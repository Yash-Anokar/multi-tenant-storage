const FileService = require('../services/file.service');
const AuditService = require('../services/audit.service');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');

const listFiles = asyncHandler(async (req, res) => {
  const result = await FileService.listFiles(req.user._id, {
    page: req.query.page,
    limit: req.query.limit
  });

  sendSuccess(res, {
    message: 'Files fetched successfully',
    data: result.items,
    meta: result.pagination
  });
});

const uploadFile = asyncHandler(async (req, res) => {
  const file = await FileService.uploadFile({
    user: req.user,
    file: req.file,
    tier: req.query.tier
  });

  AuditService.log({
    userId: req.user._id,
    action: 'UPLOAD',
    resourceType: 'file',
    resourceId: file.id,
    metadata: { fileName: file.fileName, fileSize: file.fileSize, tier: file.storageTier },
    req
  });

  sendSuccess(res, {
    statusCode: 201,
    message: 'File uploaded successfully',
    data: file
  });
});

const downloadFile = asyncHandler(async (req, res, next) => {
  const { file, stream } = await FileService.getDownloadStream({
    fileId: req.params.fileId,
    userId: req.user._id
  });

  AuditService.log({
    userId: req.user._id,
    action: 'DOWNLOAD',
    resourceType: 'file',
    resourceId: file._id.toString(),
    metadata: { fileName: file.fileName, fileSize: file.fileSize },
    req
  });

  res.setHeader('Content-Type', file.mimeType || 'application/octet-stream');
  res.setHeader('Content-Length', file.fileSize);
  res.setHeader(
    'Content-Disposition',
    `attachment; filename*=UTF-8''${encodeURIComponent(file.fileName)}`
  );

  stream.on('error', next);
  stream.pipe(res);
});

const deleteFile = asyncHandler(async (req, res) => {
  const deletedFile = await FileService.deleteFile({
    fileId: req.params.fileId,
    userId: req.user._id
  });

  AuditService.log({
    userId: req.user._id,
    action: 'DELETE',
    resourceType: 'file',
    resourceId: deletedFile.id,
    metadata: { fileName: deletedFile.fileName, fileSize: deletedFile.fileSize },
    req
  });

  sendSuccess(res, {
    message: 'File deleted successfully',
    data: deletedFile
  });
});

const restoreFile = asyncHandler(async (req, res) => {
  const restoredFile = await FileService.restoreFile({
    fileId: req.params.fileId,
    userId: req.user._id
  });

  AuditService.log({
    userId: req.user._id,
    action: 'RESTORE',
    resourceType: 'file',
    resourceId: restoredFile.id,
    metadata: { fileName: restoredFile.fileName },
    req
  });

  sendSuccess(res, {
    message: 'File restored successfully',
    data: restoredFile
  });
});

const changeTier = asyncHandler(async (req, res) => {
  const { tier } = req.body;
  const result = await FileService.changeTier({
    fileId: req.params.fileId,
    userId: req.user._id,
    newTier: tier
  });

  AuditService.log({
    userId: req.user._id,
    action: 'TIER_CHANGE',
    resourceType: 'file',
    resourceId: result.id,
    metadata: { from: result.previousTier, to: result.storageTier, fileName: result.fileName },
    req
  });

  sendSuccess(res, {
    message: `File moved to ${result.storageTierLabel}`,
    data: result
  });
});

const getStorageTiers = asyncHandler(async (req, res) => {
  const tiers = FileService.getStorageTiers();
  sendSuccess(res, {
    message: 'Storage tiers fetched successfully',
    data: tiers
  });
});

module.exports = {
  changeTier,
  deleteFile,
  downloadFile,
  getStorageTiers,
  listFiles,
  restoreFile,
  uploadFile
};
