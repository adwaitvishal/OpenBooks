/**
 * Money tests - Verify exact arithmetic and currency handling
 */

import { Money } from '../../src/engine/Money.js';

describe('Money', () => {
  test('creates money from major units', () => {
    const money = Money.fromMajorUnits(100.50, 'USD');
    expect(money.toMajorUnits()).toBe(100.50);
    expect(money.currency).toBe('USD');
  });

  test('creates money from minor units', () => {
    const money = Money.fromMinorUnits(10050n, 'USD');
    expect(money.toMajorUnits()).toBe(100.50);
  });

  test('adds money correctly', () => {
    const a = Money.fromMajorUnits(100, 'USD');
    const b = Money.fromMajorUnits(50, 'USD');
    const sum = a.add(b);
    expect(sum.toMajorUnits()).toBe(150);
  });

  test('subtracts money correctly', () => {
    const a = Money.fromMajorUnits(100, 'USD');
    const b = Money.fromMajorUnits(30, 'USD');
    const diff = a.subtract(b);
    expect(diff.toMajorUnits()).toBe(70);
  });

  test('negates money', () => {
    const money = Money.fromMajorUnits(100, 'USD');
    const negated = money.negate();
    expect(negated.toMajorUnits()).toBe(-100);
  });

  test('throws on currency mismatch', () => {
    const usd = Money.fromMajorUnits(100, 'USD');
    const eur = Money.fromMajorUnits(100, 'EUR');
    expect(() => usd.add(eur)).toThrow('Currency mismatch');
  });

  test('checks if zero', () => {
    const zero = Money.zero('USD');
    expect(zero.isZero()).toBe(true);
    expect(zero.isPositive()).toBe(false);
    expect(zero.isNegative()).toBe(false);
  });

  test('checks if positive', () => {
    const money = Money.fromMajorUnits(100, 'USD');
    expect(money.isPositive()).toBe(true);
    expect(money.isNegative()).toBe(false);
  });

  test('checks if negative', () => {
    const money = Money.fromMajorUnits(-100, 'USD');
    expect(money.isNegative()).toBe(true);
    expect(money.isPositive()).toBe(false);
  });

  test('equals comparison', () => {
    const a = Money.fromMajorUnits(100, 'USD');
    const b = Money.fromMajorUnits(100, 'USD');
    const c = Money.fromMajorUnits(50, 'USD');
    
    expect(a.equals(b)).toBe(true);
    expect(a.equals(c)).toBe(false);
  });

  test('handles JPY (no minor units)', () => {
    const money = Money.fromMajorUnits(1000, 'JPY');
    expect(money.toMajorUnits()).toBe(1000);
  });
});

