const {
  STORAGE_TIERS,
  RETRIEVAL_COST_PER_GB,
  DEFAULT_STORAGE_TIER,
  STORAGE_RATE_RUPEES_PER_GB,
  REQUEST_RATE_RUPEES_PER_100,
  BYTES_IN_GB
} = require('../../src/constants/billing');

describe('billing constants', () => {
  test('base storage rate is ₹5/GB', () => {
    expect(STORAGE_RATE_RUPEES_PER_GB).toBe(5);
  });

  test('base request rate is ₹1/100 requests', () => {
    expect(REQUEST_RATE_RUPEES_PER_100).toBe(1);
  });

  test('BYTES_IN_GB is correct', () => {
    expect(BYTES_IN_GB).toBe(1073741824);
  });

  test('default storage tier is hot', () => {
    expect(DEFAULT_STORAGE_TIER).toBe('hot');
  });

  test('all four tiers are defined', () => {
    const tierKeys = Object.keys(STORAGE_TIERS);
    expect(tierKeys).toContain('hot');
    expect(tierKeys).toContain('cool');
    expect(tierKeys).toContain('cold');
    expect(tierKeys).toContain('archive');
    expect(tierKeys.length).toBe(4);
  });

  test('tier multipliers decrease from hot to archive', () => {
    expect(STORAGE_TIERS.hot.multiplier).toBeGreaterThan(STORAGE_TIERS.cool.multiplier);
    expect(STORAGE_TIERS.cool.multiplier).toBeGreaterThan(STORAGE_TIERS.cold.multiplier);
    expect(STORAGE_TIERS.cold.multiplier).toBeGreaterThan(STORAGE_TIERS.archive.multiplier);
  });

  test('retrieval costs increase from hot to archive', () => {
    expect(RETRIEVAL_COST_PER_GB.hot).toBeLessThan(RETRIEVAL_COST_PER_GB.cool);
    expect(RETRIEVAL_COST_PER_GB.cool).toBeLessThan(RETRIEVAL_COST_PER_GB.cold);
    expect(RETRIEVAL_COST_PER_GB.cold).toBeLessThan(RETRIEVAL_COST_PER_GB.archive);
  });

  test('every tier has a label and description', () => {
    Object.values(STORAGE_TIERS).forEach((tier) => {
      expect(tier.label).toBeDefined();
      expect(tier.description).toBeDefined();
      expect(typeof tier.label).toBe('string');
      expect(typeof tier.description).toBe('string');
    });
  });
});
