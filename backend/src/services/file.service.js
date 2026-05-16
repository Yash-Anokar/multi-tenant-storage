const crypto = require('crypto');
const path = require('path');
const File = require('../models/file.model');
const { DEFAULT_STORAGE_TIER, STORAGE_TIERS } = require('../constants/billing');
const ApiError = require('../utils/apiError');
const { formatBytes } = require('../utils/billing');
const storageProvider = require('./storage');
const UsageService = require('./usage.service');

const sanitizeFilename = (filename) =>
  filename
    .normalize('NFKD')
    .replace(/[^\w.-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

const buildStorageKey = (userId, filename) => {
  const ext = path.extname(filename);
  const baseName = path.basename(filename, ext);
  const safeName = sanitizeFilename(baseName) || 'file';
  const uniqueSuffix = crypto.randomUUID();
  const now = new Date();
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, '0');
  return `${userId}/${year}/${month}/${safeName}-${uniqueSuffix}${ext}`;
};

const serializeFile = (file) => ({
  id: file._id.toString(),
  userId: file.userId.toString(),
  fileName: file.fileName,
  fileSize: file.fileSize,
  fileSizeFormatted: formatBytes(file.fileSize),
  storagePath: file.storagePath,
  storageProvider: file.storageProvider,
  storageTier: file.storageTier || DEFAULT_STORAGE_TIER,
  storageTierLabel: STORAGE_TIERS[file.storageTier || DEFAULT_STORAGE_TIER]?.label || 'Hot (Standard)',
  mimeType: file.mimeType,
  isDeleted: file.isDeleted || false,
  version: file.version || 1,
  createdAt: file.createdAt,
  ...(file.deletedAt && { deletedAt: file.deletedAt })
});

const listFiles = async (userId, { page = 1, limit = 50, includeDeleted = false } = {}) => {
  const skip = (page - 1) * limit;
  const filter = { userId };
  if (!includeDeleted) {
    filter.isDeleted = { $ne: true };
  }

  const [files, total] = await Promise.all([
    File.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    File.countDocuments(filter)
  ]);

  return {
    items: files.map(serializeFile),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1
    }
  };
};

const uploadFile = async ({ user, file, tier = DEFAULT_STORAGE_TIER }) => {
  if (!file) {
    throw new ApiError(400, 'A file is required');
  }

  if (!STORAGE_TIERS[tier]) {
    throw new ApiError(400, `Invalid storage tier. Choose from: ${Object.keys(STORAGE_TIERS).join(', ')}`);
  }

  const usage = await UsageService.getUsageDocument(user._id);
  if (user.storageLimitBytes && usage.storageUsed + file.size > user.storageLimitBytes) {
    throw new ApiError(413, `Storage limit exceeded. Limit: ${formatBytes(user.storageLimitBytes)}`);
  }

  const storageKey = buildStorageKey(user._id.toString(), file.originalname);
  await storageProvider.upload({
    key: storageKey,
    buffer: file.buffer,
    contentType: file.mimetype
  });

  try {
    const fileDoc = await File.create({
      userId: user._id,
      fileName: file.originalname,
      fileSize: file.size,
      storagePath: storageKey,
      storageProvider: storageProvider.name,
      storageTier: tier,
      mimeType: file.mimetype
    });

    await UsageService.recordUpload({
      userId: user._id,
      fileSize: file.size
    });

    return serializeFile(fileDoc);
  } catch (error) {
    await storageProvider.delete({ key: storageKey });
    throw error;
  }
};

const findUserFile = async (fileId, userId) => {
  const file = await File.findOne({ _id: fileId, userId });
  if (!file) {
    throw new ApiError(404, 'File not found');
  }

  return file;
};

const getDownloadStream = async ({ fileId, userId }) => {
  const file = await findUserFile(fileId, userId);
  if (file.isDeleted) {
    throw new ApiError(410, 'This file has been deleted. Restore it first to download.');
  }

  const download = await storageProvider.getDownloadStream({ key: file.storagePath });
  await UsageService.recordDownload({ userId, egressBytes: file.fileSize });

  return {
    file,
    stream: download.stream
  };
};

// Soft delete — file is marked deleted but storage is retained for 30 days
const deleteFile = async ({ fileId, userId }) => {
  const file = await findUserFile(fileId, userId);
  if (file.isDeleted) {
    throw new ApiError(400, 'File is already deleted');
  }

  file.isDeleted = true;
  file.deletedAt = new Date();
  await file.save();

  await UsageService.recordDelete({
    userId,
    fileSize: file.fileSize
  });

  return serializeFile(file);
};

// Restore a soft-deleted file
const restoreFile = async ({ fileId, userId }) => {
  const file = await findUserFile(fileId, userId);
  if (!file.isDeleted) {
    throw new ApiError(400, 'File is not deleted');
  }

  // Verify the underlying storage still has the file
  try {
    await storageProvider.getDownloadStream({ key: file.storagePath });
  } catch (error) {
    throw new ApiError(410, 'File content has been permanently purged and cannot be restored');
  }

  file.isDeleted = false;
  file.deletedAt = null;
  await file.save();

  await UsageService.recordUpload({
    userId,
    fileSize: file.fileSize
  });

  return serializeFile(file);
};

// Change storage tier
const changeTier = async ({ fileId, userId, newTier }) => {
  if (!STORAGE_TIERS[newTier]) {
    throw new ApiError(400, `Invalid storage tier. Choose from: ${Object.keys(STORAGE_TIERS).join(', ')}`);
  }

  const file = await findUserFile(fileId, userId);
  if (file.isDeleted) {
    throw new ApiError(400, 'Cannot change tier of a deleted file');
  }

  const oldTier = file.storageTier;
  if (oldTier === newTier) {
    throw new ApiError(400, `File is already in the ${STORAGE_TIERS[newTier].label} tier`);
  }

  file.storageTier = newTier;
  await file.save();

  return {
    ...serializeFile(file),
    previousTier: oldTier,
    previousTierLabel: STORAGE_TIERS[oldTier]?.label
  };
};

// Get available storage tiers
const getStorageTiers = () =>
  Object.entries(STORAGE_TIERS).map(([key, config]) => ({
    id: key,
    label: config.label,
    multiplier: config.multiplier,
    description: config.description
  }));

module.exports = {
  changeTier,
  deleteFile,
  getDownloadStream,
  getStorageTiers,
  listFiles,
  restoreFile,
  uploadFile
};
