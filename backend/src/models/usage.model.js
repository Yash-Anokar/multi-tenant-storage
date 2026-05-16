const mongoose = require('mongoose');
const { getMonthKey } = require('../utils/date');

const usageSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true
    },
    storageUsed: {
      type: Number,
      default: 0,
      min: 0
    },
    uploadCount: {
      type: Number,
      default: 0,
      min: 0
    },
    downloadCount: {
      type: Number,
      default: 0,
      min: 0
    },
    egressBytes: {
      type: Number,
      default: 0,
      min: 0
    },
    cycleKey: {
      type: String,
      default: () => getMonthKey(),
      index: true
    },
    cycleUploadCount: {
      type: Number,
      default: 0,
      min: 0
    },
    cycleDownloadCount: {
      type: Number,
      default: 0,
      min: 0
    },
    cycleStorageUsed: {
      type: Number,
      default: 0,
      min: 0
    },
    cycleEgressBytes: {
      type: Number,
      default: 0,
      min: 0
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Usage', usageSchema);
