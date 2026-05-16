const mongoose = require('mongoose');
const { DEFAULT_STORAGE_TIER, STORAGE_TIERS } = require('../constants/billing');

const fileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    fileName: {
      type: String,
      required: true,
      trim: true
    },
    fileSize: {
      type: Number,
      required: true,
      min: 0
    },
    storagePath: {
      type: String,
      required: true
    },
    storageProvider: {
      type: String,
      enum: ['local', 's3'],
      required: true
    },
    mimeType: {
      type: String,
      default: 'application/octet-stream'
    },
    storageTier: {
      type: String,
      enum: Object.keys(STORAGE_TIERS),
      default: DEFAULT_STORAGE_TIER,
      index: true
    },
    isDeleted: {
      type: Boolean,
      default: false,
      index: true
    },
    deletedAt: {
      type: Date,
      default: null
    },
    version: {
      type: Number,
      default: 1
    }
  },
  {
    timestamps: true
  }
);

fileSchema.index({ userId: 1, isDeleted: 1, createdAt: -1 });

module.exports = mongoose.model('File', fileSchema);
