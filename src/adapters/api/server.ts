import express, { Request, Response } from 'express';
import { AccountingService } from '../../application/index.js';
import { AccountData, JournalEntryData } from '../../engine/index.js';

export function createAPIServer(accountingService: AccountingService) {
  const app = express();
  app.use(express.json());

  app.get('/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', service: 'OpenBooks API v1' });
  });

  app.post('/v1/accounts', async (req: Request, res: Response) => {
    try {
      const accountData: AccountData = req.body;
      await accountingService.createAccount(accountData);
      res.status(201).json({ success: true });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.get('/v1/accounts', (_req: Request, res: Response) => {
    try {
      const accounts = accountingService.getChartOfAccounts().getAllAccounts();
      res.json(accounts);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get('/v1/accounts/:code/balance', (req: Request, res: Response) => {
    try {
      const code = String(req.params.code);
      const balance = accountingService.getBalance(code);
      res.json({
        accountCode: balance.accountCode,
        balance: {
          amount: balance.balance.toMajorUnits(),
          currency: balance.balance.currency
        },
        debitTotal: {
          amount: balance.debitTotal.toMajorUnits(),
          currency: balance.debitTotal.currency
        },
        creditTotal: {
          amount: balance.creditTotal.toMajorUnits(),
          currency: balance.creditTotal.currency
        }
      });
    } catch (error: any) {
      res.status(404).json({ error: error.message });
    }
  });

  app.post('/v1/journal-entries', async (req: Request, res: Response) => {
    try {
      const entryData: JournalEntryData = req.body;
      entryData.date = new Date(entryData.date);
      await accountingService.postJournalEntry(entryData);
      res.status(201).json({ success: true });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.get('/v1/journal-entries', (_req: Request, res: Response) => {
    try {
      const entries = accountingService.getAllJournalEntries();
      res.json(entries);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get('/v1/balances', (_req: Request, res: Response) => {
    try {
      const balances = accountingService.getAllBalances();
      res.json(balances.map(b => ({
        accountCode: b.accountCode,
        balance: {
          amount: b.balance.toMajorUnits(),
          currency: b.balance.currency
        }
      })));
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get('/v1/verify', (_req: Request, res: Response) => {
    try {
      const isValid = accountingService.verifyAccountingEquation();
      res.json({ valid: isValid });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  return app;
}

