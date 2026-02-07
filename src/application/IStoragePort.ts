import { AccountData, JournalEntryData } from '../engine/index.js';

export interface IStoragePort {
  saveAccount(account: AccountData): Promise<void>;
  getAccount(code: string): Promise<AccountData | null>;
  getAllAccounts(): Promise<AccountData[]>;

  saveJournalEntry(entry: JournalEntryData): Promise<void>;
  getJournalEntry(id: string): Promise<JournalEntryData | null>;
  getAllJournalEntries(): Promise<JournalEntryData[]>;
  getJournalEntriesForAccount(accountCode: string): Promise<JournalEntryData[]>;

  clear(): Promise<void>;
}

