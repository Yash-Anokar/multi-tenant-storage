const { getMonthKey, getMonthBounds, getNextMonthKey } = require('../../src/utils/date');

describe('getMonthKey', () => {
  test('returns YYYY-MM format', () => {
    const key = getMonthKey(new Date('2026-05-15T12:00:00Z'));
    expect(key).toBe('2026-05');
  });

  test('pads single-digit months', () => {
    const key = getMonthKey(new Date('2026-01-05T00:00:00Z'));
    expect(key).toBe('2026-01');
  });

  test('defaults to current month when no arg', () => {
    const key = getMonthKey();
    expect(key).toMatch(/^\d{4}-\d{2}$/);
  });

  test('December works correctly', () => {
    const key = getMonthKey(new Date('2025-12-31T23:59:59Z'));
    expect(key).toBe('2025-12');
  });
});

describe('getMonthBounds', () => {
  test('January bounds', () => {
    const { start, end } = getMonthBounds('2026-01');
    expect(start.toISOString()).toBe('2026-01-01T00:00:00.000Z');
    expect(end.toISOString()).toBe('2026-01-31T23:59:59.999Z');
  });

  test('February bounds (non-leap year)', () => {
    const { start, end } = getMonthBounds('2025-02');
    expect(start.toISOString()).toBe('2025-02-01T00:00:00.000Z');
    expect(end.toISOString()).toBe('2025-02-28T23:59:59.999Z');
  });

  test('February bounds (leap year)', () => {
    const { start, end } = getMonthBounds('2024-02');
    expect(start.toISOString()).toBe('2024-02-01T00:00:00.000Z');
    expect(end.toISOString()).toBe('2024-02-29T23:59:59.999Z');
  });
});

describe('getNextMonthKey', () => {
  test('increments month', () => {
    expect(getNextMonthKey('2026-05')).toBe('2026-06');
  });

  test('wraps December to next year January', () => {
    expect(getNextMonthKey('2025-12')).toBe('2026-01');
  });

  test('January to February', () => {
    expect(getNextMonthKey('2026-01')).toBe('2026-02');
  });

  test('handles consecutive calls for multi-month gap', () => {
    let key = '2025-10';
    key = getNextMonthKey(key); // 2025-11
    key = getNextMonthKey(key); // 2025-12
    key = getNextMonthKey(key); // 2026-01
    expect(key).toBe('2026-01');
  });
});
