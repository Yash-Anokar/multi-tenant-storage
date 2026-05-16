const Billing = require('../models/billing.model');
const Usage = require('../models/usage.model');
const {
  calculateRequestCost,
  calculateRetrievalCost,
  calculateStorageCostFromBytes,
  calculateTotalCost,
  formatBytes
} = require('../utils/billing');
const { getMonthBounds, getMonthKey, getNextMonthKey } = require('../utils/date');

const createBillingRecord = async ({ userId, cycleKey, storageUsed, requestCount, egressBytes = 0 }) => {
  if (storageUsed === 0 && requestCount === 0 && egressBytes === 0) {
    return;
  }

  const { start, end } = getMonthBounds(cycleKey);
  const storageCost = calculateStorageCostFromBytes(storageUsed);
  const requestCost = calculateRequestCost(requestCount);
  const retrievalCost = calculateRetrievalCost(egressBytes);
  const totalCost = calculateTotalCost({ storageCost, requestCost, retrievalCost });

  await Billing.updateOne(
    { userId, cycleKey },
    {
      $setOnInsert: {
        userId,
        cycleKey,
        storageUsed,
        requestCount,
        egressBytes,
        storageCost,
        requestCost,
        retrievalCost,
        totalCost,
        periodStart: start,
        periodEnd: end,
        billingDate: new Date(),
        currency: 'INR'
      }
    },
    { upsert: true }
  );
};

const rollUsageCycleIfNeeded = async (usage) => {
  const currentCycleKey = getMonthKey();
  if (usage.cycleKey === currentCycleKey) {
    return usage;
  }

  await createBillingRecord({
    userId: usage.userId,
    cycleKey: usage.cycleKey,
    storageUsed: usage.cycleStorageUsed,
    requestCount: usage.cycleUploadCount + usage.cycleDownloadCount,
    egressBytes: usage.cycleEgressBytes || 0
  });

  let nextCycleKey = getNextMonthKey(usage.cycleKey);
  while (nextCycleKey !== currentCycleKey) {
    await createBillingRecord({
      userId: usage.userId,
      cycleKey: nextCycleKey,
      storageUsed: usage.storageUsed,
      requestCount: 0,
      egressBytes: 0
    });
    nextCycleKey = getNextMonthKey(nextCycleKey);
  }

  usage.cycleKey = currentCycleKey;
  usage.cycleUploadCount = 0;
  usage.cycleDownloadCount = 0;
  usage.cycleStorageUsed = usage.storageUsed;
  usage.cycleEgressBytes = 0;
  await usage.save();
  return usage;
};

const ensureUsage = async (userId) => {
  let usage = await Usage.findOne({ userId });
  if (!usage) {
    usage = await Usage.create({
      userId,
      cycleStorageUsed: 0
    });
  }

  return rollUsageCycleIfNeeded(usage);
};

const serializeUsage = (usage) => ({
  userId: usage.userId.toString(),
  storageUsed: usage.storageUsed,
  storageUsedFormatted: formatBytes(usage.storageUsed),
  uploadCount: usage.uploadCount,
  downloadCount: usage.downloadCount,
  egressBytes: usage.egressBytes || 0,
  egressFormatted: formatBytes(usage.egressBytes || 0),
  currentCycle: usage.cycleKey,
  currentCycleUploadCount: usage.cycleUploadCount,
  currentCycleDownloadCount: usage.cycleDownloadCount,
  currentCycleStorageUsed: usage.cycleStorageUsed,
  currentCycleStorageUsedFormatted: formatBytes(usage.cycleStorageUsed),
  currentCycleEgressBytes: usage.cycleEgressBytes || 0,
  currentCycleEgressFormatted: formatBytes(usage.cycleEgressBytes || 0)
});

const getUsageForUser = async (userId) => {
  const usage = await ensureUsage(userId);
  return serializeUsage(usage);
};

const getUsageDocument = async (userId) => ensureUsage(userId);

// Atomic increment for upload — prevents race conditions under concurrency
const recordUpload = async ({ userId, fileSize }) => {
  await ensureUsage(userId);
  const usage = await Usage.findOneAndUpdate(
    { userId },
    {
      $inc: {
        storageUsed: fileSize,
        uploadCount: 1,
        cycleUploadCount: 1,
        cycleStorageUsed: fileSize
      }
    },
    { new: true }
  );
  return usage;
};

// Atomic decrement for delete
const recordDelete = async ({ userId, fileSize }) => {
  await ensureUsage(userId);
  const usage = await Usage.findOneAndUpdate(
    { userId },
    {
      $inc: {
        storageUsed: -fileSize,
        cycleStorageUsed: -fileSize
      }
    },
    { new: true }
  );

  // Floor at 0 — avoid negative values from edge cases
  if (usage.storageUsed < 0 || usage.cycleStorageUsed < 0) {
    usage.storageUsed = Math.max(usage.storageUsed, 0);
    usage.cycleStorageUsed = Math.max(usage.cycleStorageUsed, 0);
    await usage.save();
  }

  return usage;
};

// Atomic increment for download with egress tracking
const recordDownload = async ({ userId, egressBytes = 0 }) => {
  await ensureUsage(userId);
  const usage = await Usage.findOneAndUpdate(
    { userId },
    {
      $inc: {
        downloadCount: 1,
        cycleDownloadCount: 1,
        egressBytes: egressBytes,
        cycleEgressBytes: egressBytes
      }
    },
    { new: true }
  );
  return usage;
};

module.exports = {
  ensureUsage,
  getUsageDocument,
  getUsageForUser,
  recordDelete,
  recordDownload,
  recordUpload
};
