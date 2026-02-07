/**
 * Money - Exact monetary value with currency
 * 
 * Invariants:
 * - No floating point arithmetic (uses integer cents/minor units)
 * - Currency is explicit and immutable
 * - All operations return new instances (immutable)
 */

export type Currency = 'USD' | 'EUR' | 'GBP' | 'INR' | 'JPY';

export class Money {
  private constructor(
    public readonly amountInMinorUnits: bigint,
    public readonly currency: Currency
  ) {}

  static zero(currency: Currency): Money {
    return new Money(0n, currency);
  }

  static fromMajorUnits(amount: number, currency: Currency): Money {
    const minorUnits = this.getMinorUnitsPerMajor(currency);
    const amountInMinorUnits = BigInt(Math.round(amount * minorUnits));
    return new Money(amountInMinorUnits, currency);
  }

  static fromMinorUnits(amount: bigint, currency: Currency): Money {
    return new Money(amount, currency);
  }

  private static getMinorUnitsPerMajor(currency: Currency): number {
    // JPY has no minor units, others use 100
    return currency === 'JPY' ? 1 : 100;
  }

  add(other: Money): Money {
    this.assertSameCurrency(other);
    return new Money(this.amountInMinorUnits + other.amountInMinorUnits, this.currency);
  }

  subtract(other: Money): Money {
    this.assertSameCurrency(other);
    return new Money(this.amountInMinorUnits - other.amountInMinorUnits, this.currency);
  }

  negate(): Money {
    return new Money(-this.amountInMinorUnits, this.currency);
  }

  isZero(): boolean {
    return this.amountInMinorUnits === 0n;
  }

  isPositive(): boolean {
    return this.amountInMinorUnits > 0n;
  }

  isNegative(): boolean {
    return this.amountInMinorUnits < 0n;
  }

  equals(other: Money): boolean {
    return this.currency === other.currency && 
           this.amountInMinorUnits === other.amountInMinorUnits;
  }

  toMajorUnits(): number {
    const minorUnits = Money.getMinorUnitsPerMajor(this.currency);
    return Number(this.amountInMinorUnits) / minorUnits;
  }

  toString(): string {
    return `${this.currency} ${this.toMajorUnits().toFixed(2)}`;
  }

  private assertSameCurrency(other: Money): void {
    if (this.currency !== other.currency) {
      throw new Error(`Currency mismatch: ${this.currency} vs ${other.currency}`);
    }
  }
}

