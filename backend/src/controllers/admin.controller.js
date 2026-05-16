const AdminService = require('../services/admin.service');
const AuditService = require('../services/audit.service');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');

const getUsers = asyncHandler(async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 20;
  const users = await AdminService.getAllUsers({ page, limit });

  sendSuccess(res, {
    message: 'Users fetched successfully',
    data: users.items,
    meta: users.pagination
  });
});

const getStorageOverview = asyncHandler(async (req, res) => {
  const overview = await AdminService.getStorageOverview();
  sendSuccess(res, {
    message: 'Storage overview fetched successfully',
    data: overview
  });
});

const getRevenueOverview = asyncHandler(async (req, res) => {
  const overview = await AdminService.getRevenueOverview();
  sendSuccess(res, {
    message: 'Revenue overview fetched successfully',
    data: overview
  });
});

const updateUserQuota = asyncHandler(async (req, res) => {
  const { storageLimitBytes } = req.body;
  const result = await AdminService.updateUserQuota({
    userId: req.params.userId,
    storageLimitBytes
  });

  AuditService.log({
    userId: req.user._id,
    action: 'QUOTA_UPDATE',
    resourceType: 'user',
    resourceId: req.params.userId,
    metadata: { newLimitBytes: storageLimitBytes },
    req
  });

  sendSuccess(res, {
    message: 'User quota updated successfully',
    data: result
  });
});

const getAuditLogs = asyncHandler(async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 100;
  const logs = await AdminService.getAuditLogs({ page, limit });

  sendSuccess(res, {
    message: 'Audit logs fetched successfully',
    data: logs.items,
    meta: logs.pagination
  });
});

module.exports = {
  getAuditLogs,
  getRevenueOverview,
  getStorageOverview,
  getUsers,
  updateUserQuota
};
