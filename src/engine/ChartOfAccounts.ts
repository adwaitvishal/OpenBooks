/**
 * ChartOfAccounts - In-memory registry of accounts
 * 
 * Invariants:
 * - Account codes are unique
 * - Parent accounts must exist before children
 * - No circular parent-child relationships
 */

import { Account, AccountData } from './Account.js';

export class ChartOfAccounts {
  private accounts: Map<string, Account> = new Map();

  addAccount(data: AccountData): Account {
    if (this.accounts.has(data.code)) {
      throw new Error(`Account with code ${data.code} already exists`);
    }

    // Validate parent exists if specified
    if (data.parentCode && !this.accounts.has(data.parentCode)) {
      throw new Error(`Parent account ${data.parentCode} does not exist`);
    }

    const account = new Account(data);
    this.accounts.set(account.code, account);
    return account;
  }

  getAccount(code: string): Account | undefined {
    return this.accounts.get(code);
  }

  getAccountOrThrow(code: string): Account {
    const account = this.getAccount(code);
    if (!account) {
      throw new Error(`Account ${code} not found`);
    }
    return account;
  }

  getAllAccounts(): Account[] {
    return Array.from(this.accounts.values());
  }

  hasAccount(code: string): boolean {
    return this.accounts.has(code);
  }

  getChildAccounts(parentCode: string): Account[] {
    return this.getAllAccounts().filter(
      account => account.parentCode === parentCode
    );
  }
}

