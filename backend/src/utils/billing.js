const {
  STORAGE_RATE_RUPEES_PER_GB,
  REQUEST_RATE_RUPEES_PER_100,
  BYTES_IN_GB,
  STORAGE_TIERS,
  RETRIEVAL_COST_PER_GB,
  DEFAULT_STORAGE_TIER
} = require('../constants/billing');

const roundCurrency = (value) => Number((Math.round(value * 100) / 100).toFixed(2));

const getTierMultiplier = (tier) => {
  const config = STORAGE_TIERS[tier] || STORAGE_TIERS[DEFAULT_STORAGE_TIER];
  return config.multiplier;
};

const calculateStorageCostFromBytes = (bytes, tier = DEFAULT_STORAGE_TIER) =>
  roundCurrency((Math.max(bytes, 0) / BYTES_IN_GB) * STORAGE_RATE_RUPEES_PER_GB * getTierMultiplier(tier));

const calculateRequestCost = (requestCount) =>
  roundCurrency((Math.max(requestCount, 0) / 100) * REQUEST_RATE_RUPEES_PER_100);

const calculateRetrievalCost = (egressBytes, tier = DEFAULT_STORAGE_TIER) => {
  const costPerGb = RETRIEVAL_COST_PER_GB[tier] || 0;
  return roundCurrency((Math.max(egressBytes, 0) / BYTES_IN_GB) * costPerGb);
};

const calculateTotalCost = ({ storageCost, requestCost, retrievalCost = 0 }) =>
  roundCurrency(storageCost + requestCost + retrievalCost);

const formatBytes = (bytes) => {
  if (!bytes) {
    return '0 Bytes';
  }

  const units = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const exponent = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / 1024 ** exponent;
  return `${value.toFixed(exponent === 0 ? 0 : 2)} ${units[exponent]}`;
};

module.exports = {
  calculateRequestCost,
  calculateRetrievalCost,
  calculateStorageCostFromBytes,
  calculateTotalCost,
  formatBytes,
  getTierMultiplier,
  roundCurrency
};
