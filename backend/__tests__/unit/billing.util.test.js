const {
  calculateStorageCostFromBytes,
  calculateRequestCost,
  calculateRetrievalCost,
  calculateTotalCost,
  formatBytes,
  getTierMultiplier,
  roundCurrency
} = require('../../src/utils/billing');

describe('roundCurrency', () => {
  test('rounds to 2 decimal places', () => {
    expect(roundCurrency(3.456)).toBe(3.46);
    expect(roundCurrency(0)).toBe(0);
    expect(roundCurrency(10.999)).toBe(11);
    expect(roundCurrency(2.504)).toBe(2.5);
  });
});

describe('calculateStorageCostFromBytes', () => {
  const GB = 1024 * 1024 * 1024;

  test('1 GB hot tier costs ₹5', () => {
    expect(calculateStorageCostFromBytes(GB, 'hot')).toBe(5);
  });

  test('1 GB cool tier costs ₹2.5 (50% of hot)', () => {
    expect(calculateStorageCostFromBytes(GB, 'cool')).toBe(2.5);
  });

  test('1 GB cold tier costs ₹1.25 (25% of hot)', () => {
    expect(calculateStorageCostFromBytes(GB, 'cold')).toBe(1.25);
  });

  test('1 GB archive tier costs ₹0.5 (10% of hot)', () => {
    expect(calculateStorageCostFromBytes(GB, 'archive')).toBe(0.5);
  });

  test('0 bytes costs ₹0', () => {
    expect(calculateStorageCostFromBytes(0)).toBe(0);
  });

  test('negative bytes treated as 0', () => {
    expect(calculateStorageCostFromBytes(-500)).toBe(0);
  });

  test('defaults to hot tier when no tier specified', () => {
    expect(calculateStorageCostFromBytes(GB)).toBe(5);
  });

  test('unknown tier falls back to hot pricing', () => {
    expect(calculateStorageCostFromBytes(GB, 'nonexistent')).toBe(5);
  });

  test('500 MB costs ₹2.5 at hot tier', () => {
    expect(calculateStorageCostFromBytes(GB / 2, 'hot')).toBe(2.5);
  });
});

describe('calculateRequestCost', () => {
  test('100 requests costs ₹1', () => {
    expect(calculateRequestCost(100)).toBe(1);
  });

  test('0 requests costs ₹0', () => {
    expect(calculateRequestCost(0)).toBe(0);
  });

  test('50 requests costs ₹0.5', () => {
    expect(calculateRequestCost(50)).toBe(0.5);
  });

  test('negative requests treated as 0', () => {
    expect(calculateRequestCost(-10)).toBe(0);
  });

  test('1000 requests costs ₹10', () => {
    expect(calculateRequestCost(1000)).toBe(10);
  });
});

describe('calculateRetrievalCost', () => {
  const GB = 1024 * 1024 * 1024;

  test('hot tier has zero retrieval cost', () => {
    expect(calculateRetrievalCost(GB, 'hot')).toBe(0);
  });

  test('cool tier costs ₹1/GB retrieval', () => {
    expect(calculateRetrievalCost(GB, 'cool')).toBe(1);
  });

  test('cold tier costs ₹3/GB retrieval', () => {
    expect(calculateRetrievalCost(GB, 'cold')).toBe(3);
  });

  test('archive tier costs ₹8/GB retrieval', () => {
    expect(calculateRetrievalCost(GB, 'archive')).toBe(8);
  });

  test('0 bytes retrieval costs ₹0', () => {
    expect(calculateRetrievalCost(0, 'archive')).toBe(0);
  });
});

describe('calculateTotalCost', () => {
  test('sums all cost components', () => {
    expect(calculateTotalCost({ storageCost: 5, requestCost: 1, retrievalCost: 3 })).toBe(9);
  });

  test('works without retrieval cost (backward compat)', () => {
    expect(calculateTotalCost({ storageCost: 5, requestCost: 1 })).toBe(6);
  });
});

describe('getTierMultiplier', () => {
  test('hot tier multiplier is 1.0', () => {
    expect(getTierMultiplier('hot')).toBe(1.0);
  });

  test('archive tier multiplier is 0.1', () => {
    expect(getTierMultiplier('archive')).toBe(0.1);
  });

  test('unknown tier defaults to hot (1.0)', () => {
    expect(getTierMultiplier('invalid')).toBe(1.0);
  });
});

describe('formatBytes', () => {
  test('0 returns "0 Bytes"', () => {
    expect(formatBytes(0)).toBe('0 Bytes');
  });

  test('null returns "0 Bytes"', () => {
    expect(formatBytes(null)).toBe('0 Bytes');
  });

  test('1024 bytes = 1.00 KB', () => {
    expect(formatBytes(1024)).toBe('1.00 KB');
  });

  test('1 MB formatted correctly', () => {
    expect(formatBytes(1024 * 1024)).toBe('1.00 MB');
  });

  test('1 GB formatted correctly', () => {
    expect(formatBytes(1024 * 1024 * 1024)).toBe('1.00 GB');
  });

  test('500 bytes stays as bytes', () => {
    expect(formatBytes(500)).toBe('500 Bytes');
  });
});
