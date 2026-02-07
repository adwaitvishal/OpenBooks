/**
 * Account - Represents a ledger account in the chart of accounts
 * 
 * Invariants:
 * - Account code is unique and immutable
 * - Account type determines normal balance (debit or credit)
 * - Accounts are organized hierarchically (parent-child)
 */

export enum AccountType {
  ASSET = 'ASSET',
  LIABILITY = 'LIABILITY',
  EQUITY = 'EQUITY',
  REVENUE = 'REVENUE',
  EXPENSE = 'EXPENSE',
}

export enum NormalBalance {
  DEBIT = 'DEBIT',
  CREDIT = 'CREDIT',
}

export interface AccountData {
  code: string;
  name: string;
  type: AccountType;
  parentCode?: string;
  description?: string;
}

export class Account {
  public readonly code: string;
  public readonly name: string;
  public readonly type: AccountType;
  public readonly parentCode?: string;
  public readonly description?: string;
  public readonly normalBalance: NormalBalance;

  constructor(data: AccountData) {
    this.code = data.code;
    this.name = data.name;
    this.type = data.type;
    this.parentCode = data.parentCode;
    this.description = data.description;
    this.normalBalance = Account.getNormalBalance(data.type);

    this.validate();
  }

  private static getNormalBalance(type: AccountType): NormalBalance {
    switch (type) {
      case AccountType.ASSET:
      case AccountType.EXPENSE:
        return NormalBalance.DEBIT;
      case AccountType.LIABILITY:
      case AccountType.EQUITY:
      case AccountType.REVENUE:
        return NormalBalance.CREDIT;
    }
  }

  private validate(): void {
    if (!this.code || this.code.trim() === '') {
      throw new Error('Account code cannot be empty');
    }
    if (!this.name || this.name.trim() === '') {
      throw new Error('Account name cannot be empty');
    }
  }

  isAsset(): boolean {
    return this.type === AccountType.ASSET;
  }

  isLiability(): boolean {
    return this.type === AccountType.LIABILITY;
  }

  isEquity(): boolean {
    return this.type === AccountType.EQUITY;
  }

  isRevenue(): boolean {
    return this.type === AccountType.REVENUE;
  }

  isExpense(): boolean {
    return this.type === AccountType.EXPENSE;
  }
}

