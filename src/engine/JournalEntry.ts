/**
 * JournalEntry - Immutable double-entry accounting transaction
 * 
 * Invariants:
 * - Sum of debits must equal sum of credits
 * - All line items must use the same currency
 * - Entry is immutable once created
 * - Entry has a unique ID and timestamp
 */

import { Money, Currency } from './Money.js';

export interface LineItem {
  accountCode: string;
  debit?: Money;
  credit?: Money;
  description?: string;
}

export interface JournalEntryData {
  id: string;
  date: Date;
  description: string;
  lineItems: LineItem[];
  reference?: string;
}

export class JournalEntry {
  public readonly id: string;
  public readonly date: Date;
  public readonly description: string;
  public readonly lineItems: readonly LineItem[];
  public readonly reference?: string;
  public readonly currency: Currency;

  constructor(data: JournalEntryData) {
    this.id = data.id;
    this.date = data.date;
    this.description = data.description;
    this.lineItems = Object.freeze([...data.lineItems]);
    this.reference = data.reference;

    // Infer currency from first line item
    const firstAmount = data.lineItems[0]?.debit || data.lineItems[0]?.credit;
    if (!firstAmount) {
      throw new Error('Journal entry must have at least one line item with an amount');
    }
    this.currency = firstAmount.currency;

    this.validate();
  }

  private validate(): void {
    if (this.lineItems.length < 2) {
      throw new Error('Journal entry must have at least 2 line items');
    }

    if (!this.description || this.description.trim() === '') {
      throw new Error('Journal entry must have a description');
    }

    // Validate each line item
    for (const item of this.lineItems) {
      this.validateLineItem(item);
    }

    // Validate double-entry balance
    this.validateBalance();
  }

  private validateLineItem(item: LineItem): void {
    if (!item.accountCode || item.accountCode.trim() === '') {
      throw new Error('Line item must have an account code');
    }

    const hasDebit = item.debit && !item.debit.isZero();
    const hasCredit = item.credit && !item.credit.isZero();

    if (!hasDebit && !hasCredit) {
      throw new Error(`Line item for account ${item.accountCode} must have either debit or credit`);
    }

    if (hasDebit && hasCredit) {
      throw new Error(`Line item for account ${item.accountCode} cannot have both debit and credit`);
    }

    // Validate currency consistency
    const amount = item.debit || item.credit!;
    if (amount.currency !== this.currency) {
      throw new Error(`All line items must use the same currency (${this.currency})`);
    }
  }

  private validateBalance(): void {
    let totalDebits = Money.zero(this.currency);
    let totalCredits = Money.zero(this.currency);

    for (const item of this.lineItems) {
      if (item.debit) {
        totalDebits = totalDebits.add(item.debit);
      }
      if (item.credit) {
        totalCredits = totalCredits.add(item.credit);
      }
    }

    if (!totalDebits.equals(totalCredits)) {
      throw new Error(
        `Journal entry is not balanced: debits=${totalDebits.toString()}, credits=${totalCredits.toString()}`
      );
    }
  }

  getTotalDebits(): Money {
    return this.lineItems.reduce(
      (sum, item) => item.debit ? sum.add(item.debit) : sum,
      Money.zero(this.currency)
    );
  }

  getTotalCredits(): Money {
    return this.lineItems.reduce(
      (sum, item) => item.credit ? sum.add(item.credit) : sum,
      Money.zero(this.currency)
    );
  }
}

