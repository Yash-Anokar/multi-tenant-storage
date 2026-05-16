// Base rates
const STORAGE_RATE_RUPEES_PER_GB = 5;
const REQUEST_RATE_RUPEES_PER_100 = 1;
const BYTES_IN_GB = 1024 * 1024 * 1024;

// Storage tier multipliers relative to standard (hot) pricing
const STORAGE_TIERS = {
  hot: {
    label: 'Hot (Standard)',
    multiplier: 1.0,
    description: 'Frequently accessed data with low-latency retrieval'
  },
  cool: {
    label: 'Cool (Infrequent)',
    multiplier: 0.5,
    description: 'Infrequently accessed data with lower storage cost'
  },
  cold: {
    label: 'Cold (Nearline)',
    multiplier: 0.25,
    description: 'Rarely accessed data, ideal for backups'
  },
  archive: {
    label: 'Archive (Vault)',
    multiplier: 0.1,
    description: 'Long-term retention with delayed retrieval'
  }
};

// Retrieval cost per GB by tier (rupees) — higher tier = higher retrieval cost
const RETRIEVAL_COST_PER_GB = {
  hot: 0,
  cool: 1,
  cold: 3,
  archive: 8
};

const DEFAULT_STORAGE_TIER = 'hot';

module.exports = {
  STORAGE_RATE_RUPEES_PER_GB,
  REQUEST_RATE_RUPEES_PER_100,
  BYTES_IN_GB,
  STORAGE_TIERS,
  RETRIEVAL_COST_PER_GB,
  DEFAULT_STORAGE_TIER
};
