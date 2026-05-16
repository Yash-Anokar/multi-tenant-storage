const mongoose = require('mongoose');

const billingSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    cycleKey: {
      type: String,
      required: true,
      index: true
    },
    storageUsed: {
      type: Number,
      required: true,
      min: 0
    },
    requestCount: {
      type: Number,
      required: true,
      min: 0
    },
    egressBytes: {
      type: Number,
      default: 0,
      min: 0
    },
    storageCost: {
      type: Number,
      required: true,
      min: 0
    },
    requestCost: {
      type: Number,
      required: true,
      min: 0
    },
    retrievalCost: {
      type: Number,
      default: 0,
      min: 0
    },
    totalCost: {
      type: Number,
      required: true,
      min: 0
    },
    periodStart: {
      type: Date,
      required: true
    },
    periodEnd: {
      type: Date,
      required: true
    },
    billingDate: {
      type: Date,
      default: Date.now
    },
    currency: {
      type: String,
      default: 'INR'
    }
  },
  {
    timestamps: true
  }
);

billingSchema.index({ userId: 1, cycleKey: 1 }, { unique: true });

module.exports = mongoose.model('Billing', billingSchema);
