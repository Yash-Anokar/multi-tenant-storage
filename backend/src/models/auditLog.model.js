const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    action: {
      type: String,
      enum: [
        'REGISTER',
        'LOGIN',
        'UPLOAD',
        'DOWNLOAD',
        'DELETE',
        'RESTORE',
        'TIER_CHANGE',
        'QUOTA_UPDATE',
        'BILLING_GENERATED'
      ],
      required: true,
      index: true
    },
    resourceType: {
      type: String,
      enum: ['file', 'user', 'billing', 'system'],
      default: 'system'
    },
    resourceId: {
      type: String,
      default: null
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },
    ip: {
      type: String,
      default: null
    },
    userAgent: {
      type: String,
      default: null
    }
  },
  {
    timestamps: true
  }
);

auditLogSchema.index({ userId: 1, createdAt: -1 });
auditLogSchema.index({ action: 1, createdAt: -1 });

module.exports = mongoose.model('AuditLog', auditLogSchema);
