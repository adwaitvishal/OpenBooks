import {
  ChartOfAccounts,
  Ledger,
  Currency,
  AccountData,
  JournalEntryData,
  JournalEntry,
  AccountBalance,
  Money
} from '../engine/index.js';
import { IStoragePort } from './IStoragePort.js';

export class AccountingService {
  private chartOfAccounts: ChartOfAccounts;
  private ledger: Ledger;

  constructor(
    private readonly storage: IStoragePort,
    currency: Currency
  ) {
    this.chartOfAccounts = new ChartOfAccounts();
    this.ledger = new Ledger(this.chartOfAccounts, currency);
  }

  async initialize(): Promise<void> {
    const accounts = await this.storage.getAllAccounts();
    for (const accountData of accounts) {
      this.chartOfAccounts.addAccount(accountData);
    }

    const entries = await this.storage.getAllJournalEntries();
    for (const entryData of entries) {
      const entry = this.reconstructJournalEntry(entryData);
      this.ledger.postEntry(entry);
    }
  }

  async createAccount(accountData: AccountData): Promise<void> {
    this.chartOfAccounts.addAccount(accountData);
    await this.storage.saveAccount(accountData);
  }

  async postJournalEntry(entryData: JournalEntryData): Promise<void> {
    const entry = this.reconstructJournalEntry(entryData);
    this.ledger.postEntry(entry);
    await this.storage.saveJournalEntry(entryData);
  }

  getBalance(accountCode: string): AccountBalance {
    return this.ledger.getBalance(accountCode);
  }

  getAllBalances(): AccountBalance[] {
    return this.ledger.getAllBalances();
  }

  getAllJournalEntries(): readonly JournalEntry[] {
    return this.ledger.getAllEntries();
  }

  getJournalEntriesForAccount(accountCode: string): JournalEntry[] {
    return this.ledger.getEntriesForAccount(accountCode);
  }

  verifyAccountingEquation(): boolean {
    return this.ledger.verifyAccountingEquation();
  }

  getChartOfAccounts(): ChartOfAccounts {
    return this.chartOfAccounts;
  }

  private reconstructJournalEntry(data: JournalEntryData): JournalEntry {
    const lineItems = data.lineItems.map(item => ({
      accountCode: item.accountCode,
      debit: item.debit ? Money.fromMinorUnits(
        BigInt((item.debit as any).amountInMinorUnits),
        (item.debit as any).currency
      ) : undefined,
      credit: item.credit ? Money.fromMinorUnits(
        BigInt((item.credit as any).amountInMinorUnits),
        (item.credit as any).currency
      ) : undefined,
      description: item.description
    }));

    return new JournalEntry({
      id: data.id,
      date: new Date(data.date),
      description: data.description,
      lineItems,
      reference: data.reference
    });
  }
}

