/**
 * Basic Usage Example
 * 
 * Demonstrates creating accounts and posting transactions
 */

import { AccountingService } from '../src/application/index.js';
import { SQLiteAdapter } from '../src/adapters/storage/index.js';
import { Money, AccountType } from '../src/engine/index.js';

async function main() {
  console.log('📚 OpenBooks - Basic Usage Example\n');

  // Initialize in-memory database
  const storage = new SQLiteAdapter(':memory:');
  const accounting = new AccountingService(storage, 'USD');
  await accounting.initialize();

  // Create chart of accounts
  console.log('Creating chart of accounts...');
  
  await accounting.createAccount({
    code: '1000',
    name: 'Cash',
    type: AccountType.ASSET
  });

  await accounting.createAccount({
    code: '1100',
    name: 'Accounts Receivable',
    type: AccountType.ASSET
  });

  await accounting.createAccount({
    code: '3000',
    name: 'Owner Equity',
    type: AccountType.EQUITY
  });

  await accounting.createAccount({
    code: '4000',
    name: 'Revenue',
    type: AccountType.REVENUE
  });

  console.log('✅ Accounts created\n');

  // Post initial capital
  console.log('Posting initial capital...');
  
  await accounting.postJournalEntry({
    id: 'je-001',
    date: new Date('2024-01-01'),
    description: 'Initial capital investment',
    lineItems: [
      {
        accountCode: '1000',
        debit: Money.fromMajorUnits(10000, 'USD')
      },
      {
        accountCode: '3000',
        credit: Money.fromMajorUnits(10000, 'USD')
      }
    ]
  });

  console.log('✅ Entry posted\n');

  // Post revenue transaction
  console.log('Posting revenue...');
  
  await accounting.postJournalEntry({
    id: 'je-002',
    date: new Date('2024-01-15'),
    description: 'Service revenue',
    lineItems: [
      {
        accountCode: '1100',
        debit: Money.fromMajorUnits(1500, 'USD')
      },
      {
        accountCode: '4000',
        credit: Money.fromMajorUnits(1500, 'USD')
      }
    ]
  });

  console.log('✅ Entry posted\n');

  // Display balances
  console.log('📊 Account Balances:');
  console.log('─'.repeat(50));
  
  const balances = accounting.getAllBalances();
  for (const balance of balances) {
    const account = accounting.getChartOfAccounts().getAccount(balance.accountCode);
    console.log(`${account?.code} ${account?.name.padEnd(25)} ${balance.balance.toString()}`);
  }

  console.log('─'.repeat(50));

  // Verify accounting equation
  const isValid = accounting.verifyAccountingEquation();
  console.log(`\n✅ Accounting equation verified: ${isValid ? 'PASS' : 'FAIL'}`);

  // Display journal entries
  console.log('\n📖 Journal Entries:');
  console.log('─'.repeat(50));
  
  const entries = accounting.getAllJournalEntries();
  for (const entry of entries) {
    console.log(`\n${entry.id} - ${entry.date.toISOString().split('T')[0]}`);
    console.log(`Description: ${entry.description}`);
    for (const item of entry.lineItems) {
      if (item.debit) {
        console.log(`  DR ${item.accountCode} ${item.debit.toString()}`);
      }
      if (item.credit) {
        console.log(`  CR ${item.accountCode} ${item.credit.toString()}`);
      }
    }
  }

  console.log('\n✅ Example complete!');
}

main().catch(console.error);

