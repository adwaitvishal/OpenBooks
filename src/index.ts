/**
 * OpenBooks - Main entry point
 * 
 * Boots the accounting engine with SQLite storage and REST API.
 * This demonstrates the local-first, headless service model.
 */

import { AccountingService } from './application/index.js';
import { SQLiteAdapter } from './adapters/storage/index.js';
import { createAPIServer } from './adapters/api/index.js';
import { Currency } from './engine/index.js';

async function main() {
  const dbPath = process.env.DB_PATH || './openbooks.db';
  const port = parseInt(process.env.PORT || '3000');
  const currency: Currency = (process.env.CURRENCY as Currency) || 'USD';

  console.log('🚀 Starting OpenBooks...');
  console.log(`   Database: ${dbPath}`);
  console.log(`   Currency: ${currency}`);
  console.log(`   API Port: ${port}`);

  // Initialize storage adapter
  const storage = new SQLiteAdapter(dbPath);

  // Initialize accounting service
  const accountingService = new AccountingService(storage, currency);
  await accountingService.initialize();

  console.log('✅ Accounting engine initialized');

  // Start API server
  const app = createAPIServer(accountingService);
  app.listen(port, () => {
    console.log(`🌐 API server listening on http://localhost:${port}`);
    console.log('');
    console.log('📚 API Endpoints:');
    console.log(`   GET  /health`);
    console.log(`   POST /v1/accounts`);
    console.log(`   GET  /v1/accounts`);
    console.log(`   GET  /v1/accounts/:code/balance`);
    console.log(`   POST /v1/journal-entries`);
    console.log(`   GET  /v1/journal-entries`);
    console.log(`   GET  /v1/balances`);
    console.log(`   GET  /v1/verify`);
    console.log('');
    console.log('💡 Try: curl http://localhost:3000/health');
  });
}

main().catch(error => {
  console.error('❌ Fatal error:', error);
  process.exit(1);
});

