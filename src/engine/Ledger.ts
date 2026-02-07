/**
 * Ledger - Maintains account balances from journal entries
 * 
 * Invariants:
 * - Balances are computed from journal entries (event sourcing)
 * - All entries are immutable and append-only
 * - Balance calculation is deterministic and replayable
 */

import { Money, Currency } from './Money.js';
import { JournalEntry } from './JournalEntry.js';
import { ChartOfAccounts } from './ChartOfAccounts.js';
import { NormalBalance } from './Account.js';

export interface AccountBalance {
  accountCode: string;
  balance: Money;
  debitTotal: Money;
  creditTotal: Money;
}

export class Ledger {
  private entries: JournalEntry[] = [];

  constructor(
    private readonly chartOfAccounts: ChartOfAccounts,
    private readonly currency: Currency
  ) {}

  /**
   * Post a journal entry to the ledger
   * Validates that all accounts exist in the chart of accounts
   */
  postEntry(entry: JournalEntry): void {
    // Validate currency matches ledger
    if (entry.currency !== this.currency) {
      throw new Error(`Entry currency ${entry.currency} does not match ledger currency ${this.currency}`);
    }

    // Validate all accounts exist
    for (const item of entry.lineItems) {
      this.chartOfAccounts.getAccountOrThrow(item.accountCode);
    }

    // Check for duplicate entry ID
    if (this.entries.some(e => e.id === entry.id)) {
      throw new Error(`Entry with ID ${entry.id} already exists`);
    }

    this.entries.push(entry);
  }

  /**
   * Get balance for a specific account
   */
  getBalance(accountCode: string): AccountBalance {
    const account = this.chartOfAccounts.getAccountOrThrow(accountCode);
    
    let debitTotal = Money.zero(this.currency);
    let creditTotal = Money.zero(this.currency);

    for (const entry of this.entries) {
      for (const item of entry.lineItems) {
        if (item.accountCode === accountCode) {
          if (item.debit) {
            debitTotal = debitTotal.add(item.debit);
          }
          if (item.credit) {
            creditTotal = creditTotal.add(item.credit);
          }
        }
      }
    }

    // Calculate balance based on normal balance
    const balance = account.normalBalance === NormalBalance.DEBIT
      ? debitTotal.subtract(creditTotal)
      : creditTotal.subtract(debitTotal);

    return {
      accountCode,
      balance,
      debitTotal,
      creditTotal
    };
  }

  /**
   * Get all balances
   */
  getAllBalances(): AccountBalance[] {
    const accounts = this.chartOfAccounts.getAllAccounts();
    return accounts.map(account => this.getBalance(account.code));
  }

  /**
   * Get all journal entries (immutable copy)
   */
  getAllEntries(): readonly JournalEntry[] {
    return [...this.entries];
  }

  /**
   * Get entries for a specific account
   */
  getEntriesForAccount(accountCode: string): JournalEntry[] {
    this.chartOfAccounts.getAccountOrThrow(accountCode);
    
    return this.entries.filter(entry =>
      entry.lineItems.some(item => item.accountCode === accountCode)
    );
  }

  /**
   * Verify the accounting equation: Assets = Liabilities + Equity
   */
  verifyAccountingEquation(): boolean {
    const balances = this.getAllBalances();
    
    let assets = Money.zero(this.currency);
    let liabilities = Money.zero(this.currency);
    let equity = Money.zero(this.currency);

    for (const { accountCode, balance } of balances) {
      const account = this.chartOfAccounts.getAccountOrThrow(accountCode);
      
      if (account.isAsset()) {
        assets = assets.add(balance);
      } else if (account.isLiability()) {
        liabilities = liabilities.add(balance);
      } else if (account.isEquity() || account.isRevenue()) {
        equity = equity.add(balance);
      } else if (account.isExpense()) {
        equity = equity.subtract(balance);
      }
    }

    return assets.equals(liabilities.add(equity));
  }
}

