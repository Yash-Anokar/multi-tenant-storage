const Billing = require('../models/billing.model');
const UsageService = require('./usage.service');
const {
  calculateRequestCost,
  calculateRetrievalCost,
  calculateStorageCostFromBytes,
  calculateTotalCost,
  formatBytes
} = require('../utils/billing');

const getCurrentBill = async (userId) => {
  const usage = await UsageService.getUsageDocument(userId);
  const requestCount = usage.cycleUploadCount + usage.cycleDownloadCount;
  const egressBytes = usage.cycleEgressBytes || 0;
  const storageCost = calculateStorageCostFromBytes(usage.cycleStorageUsed);
  const requestCost = calculateRequestCost(requestCount);
  const retrievalCost = calculateRetrievalCost(egressBytes);
  const totalCost = calculateTotalCost({ storageCost, requestCost, retrievalCost });

  return {
    cycleKey: usage.cycleKey,
    storageUsed: usage.cycleStorageUsed,
    storageUsedFormatted: formatBytes(usage.cycleStorageUsed),
    requestCount,
    egressBytes,
    egressFormatted: formatBytes(egressBytes),
    storageCost,
    requestCost,
    retrievalCost,
    totalCost,
    currency: 'INR'
  };
};

const getBillingHistory = async (userId) => {
  await UsageService.ensureUsage(userId);
  const history = await Billing.find({ userId }).sort({ billingDate: -1 });

  return history.map((bill) => ({
    id: bill._id.toString(),
    cycleKey: bill.cycleKey,
    storageUsed: bill.storageUsed,
    storageUsedFormatted: formatBytes(bill.storageUsed),
    requestCount: bill.requestCount,
    egressBytes: bill.egressBytes || 0,
    egressFormatted: formatBytes(bill.egressBytes || 0),
    storageCost: bill.storageCost,
    requestCost: bill.requestCost,
    retrievalCost: bill.retrievalCost || 0,
    totalCost: bill.totalCost,
    currency: bill.currency,
    billingDate: bill.billingDate,
    periodStart: bill.periodStart,
    periodEnd: bill.periodEnd
  }));
};

module.exports = {
  getBillingHistory,
  getCurrentBill
};
