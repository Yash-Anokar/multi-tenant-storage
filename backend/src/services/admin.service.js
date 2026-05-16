const Billing = require('../models/billing.model');
const File = require('../models/file.model');
const Usage = require('../models/usage.model');
const User = require('../models/user.model');
const AuditService = require('./audit.service');
const {
  calculateRequestCost,
  calculateRetrievalCost,
  calculateStorageCostFromBytes,
  calculateTotalCost,
  formatBytes
} = require('../utils/billing');
const { getMonthKey } = require('../utils/date');
const { STORAGE_TIERS } = require('../constants/billing');

const getAllUsers = async ({ page = 1, limit = 20 }) => {
  const skip = (page - 1) * limit;
  const [users, totalUsers] = await Promise.all([
    User.aggregate([
      {
        $lookup: {
          from: 'usages',
          localField: '_id',
          foreignField: 'userId',
          as: 'usage'
        }
      },
      {
        $unwind: {
          path: '$usage',
          preserveNullAndEmptyArrays: true
        }
      },
      {
        $project: {
          name: 1,
          email: 1,
          role: 1,
          storageLimitBytes: 1,
          createdAt: 1,
          storageUsed: { $ifNull: ['$usage.storageUsed', 0] },
          uploadCount: { $ifNull: ['$usage.uploadCount', 0] },
          downloadCount: { $ifNull: ['$usage.downloadCount', 0] },
          egressBytes: { $ifNull: ['$usage.egressBytes', 0] }
        }
      },
      { $sort: { createdAt: -1 } },
      { $skip: skip },
      { $limit: limit }
    ]),
    User.countDocuments()
  ]);

  return {
    items: users.map((user) => ({
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      storageLimitBytes: user.storageLimitBytes,
      storageUsed: user.storageUsed,
      storageUsedFormatted: formatBytes(user.storageUsed),
      uploadCount: user.uploadCount,
      downloadCount: user.downloadCount,
      egressBytes: user.egressBytes,
      egressFormatted: formatBytes(user.egressBytes),
      createdAt: user.createdAt
    })),
    pagination: {
      page,
      limit,
      totalUsers,
      totalPages: Math.ceil(totalUsers / limit) || 1
    }
  };
};

const getStorageOverview = async () => {
  const [summary] = await Usage.aggregate([
    {
      $group: {
        _id: null,
        totalStorageUsed: { $sum: '$storageUsed' },
        totalUploadCount: { $sum: '$uploadCount' },
        totalDownloadCount: { $sum: '$downloadCount' },
        totalEgressBytes: { $sum: { $ifNull: ['$egressBytes', 0] } }
      }
    }
  ]);

  // Storage tier distribution
  const tierDistribution = await File.aggregate([
    { $match: { isDeleted: { $ne: true } } },
    {
      $group: {
        _id: '$storageTier',
        count: { $sum: 1 },
        totalSize: { $sum: '$fileSize' }
      }
    }
  ]);

  const tiers = tierDistribution.map((tier) => ({
    tier: tier._id || 'hot',
    label: STORAGE_TIERS[tier._id || 'hot']?.label || 'Hot (Standard)',
    fileCount: tier.count,
    totalSize: tier.totalSize,
    totalSizeFormatted: formatBytes(tier.totalSize)
  }));

  return {
    totalStorageUsed: summary?.totalStorageUsed || 0,
    totalStorageUsedFormatted: formatBytes(summary?.totalStorageUsed || 0),
    totalUploadCount: summary?.totalUploadCount || 0,
    totalDownloadCount: summary?.totalDownloadCount || 0,
    totalEgressBytes: summary?.totalEgressBytes || 0,
    totalEgressFormatted: formatBytes(summary?.totalEgressBytes || 0),
    tierDistribution: tiers
  };
};

const getRevenueOverview = async () => {
  const currentCycleKey = getMonthKey();
  const [historicalRevenue] = await Billing.aggregate([
    {
      $group: {
        _id: null,
        totalRevenue: { $sum: '$totalCost' },
        totalBills: { $sum: 1 }
      }
    }
  ]);

  const [currentCycleRevenue] = await Billing.aggregate([
    { $match: { cycleKey: currentCycleKey } },
    {
      $group: {
        _id: null,
        currentCycleCollectedRevenue: { $sum: '$totalCost' }
      }
    }
  ]);

  const [projectedCurrentCycleUsage] = await Usage.aggregate([
    {
      $group: {
        _id: null,
        totalStorageUsed: { $sum: '$cycleStorageUsed' },
        totalRequestCount: {
          $sum: { $add: ['$cycleUploadCount', '$cycleDownloadCount'] }
        },
        totalEgressBytes: { $sum: { $ifNull: ['$cycleEgressBytes', 0] } }
      }
    }
  ]);

  const storageCost = calculateStorageCostFromBytes(projectedCurrentCycleUsage?.totalStorageUsed || 0);
  const requestCost = calculateRequestCost(projectedCurrentCycleUsage?.totalRequestCount || 0);
  const retrievalCost = calculateRetrievalCost(projectedCurrentCycleUsage?.totalEgressBytes || 0);

  return {
    totalRevenue: historicalRevenue?.totalRevenue || 0,
    totalBills: historicalRevenue?.totalBills || 0,
    currentCycleKey,
    currentCycleCollectedRevenue: currentCycleRevenue?.currentCycleCollectedRevenue || 0,
    projectedCurrentCycleRevenue: calculateTotalCost({ storageCost, requestCost, retrievalCost }),
    projectedCurrentCycleStorageCost: storageCost,
    projectedCurrentCycleRequestCost: requestCost,
    projectedCurrentCycleRetrievalCost: retrievalCost
  };
};

const updateUserQuota = async ({ userId, storageLimitBytes }) => {
  const user = await User.findByIdAndUpdate(
    userId,
    { storageLimitBytes },
    { new: true, runValidators: true }
  );

  if (!user) {
    const ApiError = require('../utils/apiError');
    throw new ApiError(404, 'User not found');
  }

  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    storageLimitBytes: user.storageLimitBytes,
    storageLimitFormatted: formatBytes(user.storageLimitBytes)
  };
};

const getAuditLogs = async (options) => AuditService.getRecentLogs(options);

module.exports = {
  getAllUsers,
  getAuditLogs,
  getRevenueOverview,
  getStorageOverview,
  updateUserQuota
};
