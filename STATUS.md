# OpenBooks - Build Status

## ✅ Completed

### 🏗️ Architecture
- [x] Hexagonal (Ports & Adapters) architecture implemented
- [x] Clean separation: Engine → Application → Adapters
- [x] Dependency inversion (Application defines ports, Adapters implement)

### 🧮 Engine Layer (Pure Domain)
- [x] **Money** - Exact arithmetic with BigInt, currency-explicit
- [x] **Account** - Account types, normal balance, hierarchy
- [x] **JournalEntry** - Immutable, double-entry balanced
- [x] **ChartOfAccounts** - Account registry
- [x] **Ledger** - Event-sourced balance calculation

### ⚙️ Application Layer
- [x] **AccountingService** - Use case orchestration
- [x] **IStoragePort** - Storage abstraction (port)

### 🔌 Adapters
- [x] **SQLiteAdapter** - Default storage implementation
- [x] **REST API** - Express-based HTTP interface (v1)
- [x] **Main entry point** - Boots engine + API server

### 🧪 Testing
- [x] Engine unit tests (Money, JournalEntry)
- [x] Test infrastructure (Vitest)
- [x] 17 tests passing

### 📚 Documentation
- [x] README.md - Quick start, API reference
- [x] ARCHITECTURE.md - Detailed design documentation
- [x] Example usage script
- [x] Inline code documentation

---

## 📦 Project Structure

```
OpenBooks/
├── src/
│   ├── engine/              # Pure accounting domain
│   │   ├── Money.ts
│   │   ├── Account.ts
│   │   ├── JournalEntry.ts
│   │   ├── ChartOfAccounts.ts
│   │   ├── Ledger.ts
│   │   └── index.ts
│   │
│   ├── application/         # Use cases & orchestration
│   │   ├── IStoragePort.ts
│   │   ├── AccountingService.ts
│   │   └── index.ts
│   │
│   ├── adapters/            # External interfaces
│   │   ├── storage/
│   │   │   ├── SQLiteAdapter.ts
│   │   │   └── index.ts
│   │   └── api/
│   │       ├── server.ts
│   │       └── index.ts
│   │
│   └── index.ts             # Main entry point
│
├── tests/
│   └── engine/
│       ├── Money.test.ts
│       └── JournalEntry.test.ts
│
├── examples/
│   └── basic-usage.ts
│
├── README.md
├── ARCHITECTURE.md
├── package.json
├── tsconfig.json
└── vitest.config.ts
```

---

## 🎯 Core Capabilities

### What OpenBooks Can Do Now

1. **Create Chart of Accounts**
   - Define accounts (Asset, Liability, Equity, Revenue, Expense)
   - Hierarchical account structure

2. **Post Journal Entries**
   - Double-entry balanced transactions
   - Immutable, append-only
   - Automatic validation

3. **Query Balances**
   - Account balances (event-sourced)
   - All balances at once
   - Debit/credit totals

4. **Verify Integrity**
   - Accounting equation validation
   - Double-entry balance checking

5. **Persist Data**
   - SQLite storage (default)
   - Pluggable storage adapters

6. **HTTP API**
   - RESTful interface (v1)
   - JSON request/response
   - Local-first by default

---

## 🚀 How to Use

### Start the Server
```bash
npm install
npm run build
npm run dev
```

Server runs on `http://localhost:3000`

### Create an Account
```bash
curl -X POST http://localhost:3000/v1/accounts \
  -H "Content-Type: application/json" \
  -d '{
    "code": "1000",
    "name": "Cash",
    "type": "ASSET"
  }'
```

### Post a Transaction
```bash
curl -X POST http://localhost:3000/v1/journal-entries \
  -H "Content-Type: application/json" \
  -d '{
    "id": "je-001",
    "date": "2024-01-01",
    "description": "Initial capital",
    "lineItems": [
      {
        "accountCode": "1000",
        "debit": {"amountInMinorUnits": "100000", "currency": "USD"}
      },
      {
        "accountCode": "3000",
        "credit": {"amountInMinorUnits": "100000", "currency": "USD"}
      }
    ]
  }'
```

### Get Balance
```bash
curl http://localhost:3000/v1/accounts/1000/balance
```

---

## 🔒 Guardrails Enforced

✅ **Double-entry balance** - Debits = Credits (always)  
✅ **Immutability** - Journal entries are append-only  
✅ **Exact arithmetic** - No floats for money  
✅ **Currency explicit** - All amounts have currency  
✅ **Deterministic** - Same inputs → same outputs  
✅ **Layer separation** - Engine has no I/O dependencies  

---

## 🎓 What This Demonstrates

1. **Hexagonal Architecture** - Clean ports & adapters
2. **Domain-Driven Design** - Rich domain model
3. **Event Sourcing** - Balances computed from events
4. **Immutability** - Functional core, imperative shell
5. **Type Safety** - TypeScript strict mode
6. **Testability** - Pure functions, no I/O in core
7. **Extensibility** - Pluggable storage, UIs

---

**Status: Architecture Complete ✅**

The foundation is solid. The engine is pure. The boundaries are clear.  
Ready for decades of accounting software.

