import Database from 'better-sqlite3';
import { IStoragePort } from '../../application/IStoragePort.js';
import { AccountData, JournalEntryData } from '../../engine/index.js';

export class SQLiteAdapter implements IStoragePort {
  private db: Database.Database;

  constructor(dbPath: string = ':memory:') {
    this.db = new Database(dbPath);
    this.initializeSchema();
  }

  private initializeSchema(): void {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS accounts (
        code TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        type TEXT NOT NULL,
        parent_code TEXT,
        description TEXT
      );

      CREATE TABLE IF NOT EXISTS journal_entries (
        id TEXT PRIMARY KEY,
        date TEXT NOT NULL,
        description TEXT NOT NULL,
        reference TEXT,
        data TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_entries_date ON journal_entries(date);
    `);
  }

  async saveAccount(account: AccountData): Promise<void> {
    const stmt = this.db.prepare(`
      INSERT INTO accounts (code, name, type, parent_code, description)
      VALUES (?, ?, ?, ?, ?)
    `);
    
    stmt.run(
      account.code,
      account.name,
      account.type,
      account.parentCode || null,
      account.description || null
    );
  }

  async getAccount(code: string): Promise<AccountData | null> {
    const stmt = this.db.prepare('SELECT * FROM accounts WHERE code = ?');
    const row = stmt.get(code) as any;
    
    if (!row) return null;

    return {
      code: row.code,
      name: row.name,
      type: row.type,
      parentCode: row.parent_code || undefined,
      description: row.description || undefined
    };
  }

  async getAllAccounts(): Promise<AccountData[]> {
    const stmt = this.db.prepare('SELECT * FROM accounts ORDER BY code');
    const rows = stmt.all() as any[];
    
    return rows.map(row => ({
      code: row.code,
      name: row.name,
      type: row.type,
      parentCode: row.parent_code || undefined,
      description: row.description || undefined
    }));
  }

  async saveJournalEntry(entry: JournalEntryData): Promise<void> {
    const stmt = this.db.prepare(`
      INSERT INTO journal_entries (id, date, description, reference, data)
      VALUES (?, ?, ?, ?, ?)
    `);

    stmt.run(
      entry.id,
      entry.date.toISOString(),
      entry.description,
      entry.reference || null,
      JSON.stringify(entry)
    );
  }

  async getJournalEntry(id: string): Promise<JournalEntryData | null> {
    const stmt = this.db.prepare('SELECT data FROM journal_entries WHERE id = ?');
    const row = stmt.get(id) as any;
    
    if (!row) return null;

    const data = JSON.parse(row.data);
    data.date = new Date(data.date);
    return data;
  }

  async getAllJournalEntries(): Promise<JournalEntryData[]> {
    const stmt = this.db.prepare('SELECT data FROM journal_entries ORDER BY date, id');
    const rows = stmt.all() as any[];

    return rows.map(row => {
      const data = JSON.parse(row.data);
      data.date = new Date(data.date);
      return data;
    });
  }

  async getJournalEntriesForAccount(accountCode: string): Promise<JournalEntryData[]> {
    const allEntries = await this.getAllJournalEntries();
    return allEntries.filter(entry =>
      entry.lineItems.some(item => item.accountCode === accountCode)
    );
  }

  async clear(): Promise<void> {
    this.db.exec(`
      DELETE FROM journal_entries;
      DELETE FROM accounts;
    `);
  }

  close(): void {
    this.db.close();
  }
}

