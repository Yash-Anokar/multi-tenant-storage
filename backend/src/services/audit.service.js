const AuditLog = require('../models/auditLog.model');
const logger = require('../config/logger');

const log = async ({ userId, action, resourceType = 'system', resourceId = null, metadata = {}, req = null }) => {
  try {
    await AuditLog.create({
      userId,
      action,
      resourceType,
      resourceId,
      metadata,
      ip: req?.ip || req?.connection?.remoteAddress || null,
      userAgent: req?.headers?.['user-agent'] || null
    });
  } catch (error) {
    // Audit logging should never crash the main flow
    logger.error('Audit log write failed', { action, userId: userId?.toString(), message: error.message });
  }
};

const getLogsForUser = async (userId, { page = 1, limit = 50 } = {}) => {
  const skip = (page - 1) * limit;
  const [logs, total] = await Promise.all([
    AuditLog.find({ userId }).sort({ createdAt: -1 }).skip(skip).limit(limit),
    AuditLog.countDocuments({ userId })
  ]);

  return {
    items: logs.map((entry) => ({
      id: entry._id.toString(),
      action: entry.action,
      resourceType: entry.resourceType,
      resourceId: entry.resourceId,
      metadata: entry.metadata,
      ip: entry.ip,
      createdAt: entry.createdAt
    })),
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 }
  };
};

const getRecentLogs = async ({ page = 1, limit = 100 } = {}) => {
  const skip = (page - 1) * limit;
  const [logs, total] = await Promise.all([
    AuditLog.find({}).sort({ createdAt: -1 }).skip(skip).limit(limit).populate('userId', 'name email'),
    AuditLog.countDocuments({})
  ]);

  return {
    items: logs.map((entry) => ({
      id: entry._id.toString(),
      userId: entry.userId?._id?.toString() || entry.userId?.toString(),
      userName: entry.userId?.name || 'Unknown',
      userEmail: entry.userId?.email || 'Unknown',
      action: entry.action,
      resourceType: entry.resourceType,
      resourceId: entry.resourceId,
      metadata: entry.metadata,
      ip: entry.ip,
      createdAt: entry.createdAt
    })),
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 }
  };
};

module.exports = {
  getLogsForUser,
  getRecentLogs,
  log
};
