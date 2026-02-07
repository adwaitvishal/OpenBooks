# OpenBooks

**Open-source accounting engine** - correct, auditable, extensible.

OpenBooks is **accounting infrastructure**, not an app. It's designed to be the foundation for decades of accounting software, built on principles of correctness, transparency, and composability.

---

## 🎯 Philosophy

* **Accounting is infrastructure** - The engine is pure, deterministic, and UI-agnostic
* **Interfaces are opinions** - The API is the product; UIs are reference implementations
* **Correctness beats features** - Double-entry invariants are non-negotiable
* **Trust beats convenience** - All behavior is auditable and replayable

---

## 🏗️ Architecture

OpenBooks follows **Hexagonal (Ports & Adapters) Architecture**:

```
┌─────────────────────────────────────────┐
│           Adapters (Outside)            │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐ │
│  │   API   │  │   TUI   │  │ Storage │ │
│  └────┬────┘  └────┬────┘  └────┬────┘ │
└───────┼───────────┼────────────┼────────┘
        │           │            │
┌───────┼───────────┼────────────┼────────┐
│       │    Application Layer   │        │
│       │  (Use Cases/Services)  │        │
│       └────────────┬────────────┘        │
└────────────────────┼─────────────────────┘
                     │
┌────────────────────┼─────────────────────┐
│              Engine (Core)               │
│   Money • Account • JournalEntry         │
│   ChartOfAccounts • Ledger               │
│   (Pure, deterministic, no I/O)          │
└──────────────────────────────────────────┘
```

### Layers

1. **Engine** (`src/engine/`) - Pure accounting domain
   - No I/O, no side effects, no dependencies
   - Immutable data structures
   - Double-entry invariants enforced

2. **Application** (`src/application/`) - Use cases and orchestration
   - Coordinates engine and storage
   - Implements business workflows

3. **Adapters** (`src/adapters/`) - External interfaces
   - **Storage**: SQLite (default), Postgres, MySQL, etc.
   - **API**: REST API (v1)
   - **TUI**: Terminal UI (reference client)

---

## 🚀 Quick Start

### Installation

```bash
npm install
npm run build
```

### Run the Server

```bash
npm run dev
```

This starts OpenBooks in **local-first mode**:
- SQLite database (`./openbooks.db`)
- REST API on `http://localhost:3000`
- Default currency: USD

### Environment Variables

```bash
DB_PATH=./my-books.db    # Database path
PORT=3000                 # API port
CURRENCY=USD              # Base currency
```

---

## 📚 API Reference

### Health Check

```bash
GET /health
```

### Accounts

```bash
# Create account
POST /v1/accounts
{
  "code": "1000",
  "name": "Cash",
  "type": "ASSET"
}

# Get all accounts
GET /v1/accounts

# Get account balance
GET /v1/accounts/1000/balance
```

### Journal Entries

```bash
# Post transaction
POST /v1/journal-entries
{
  "id": "je-001",
  "date": "2024-01-01",
  "description": "Initial capital",
  "lineItems": [
    {
      "accountCode": "1000",
      "debit": { "amountInMinorUnits": "100000", "currency": "USD" }
    },
    {
      "accountCode": "3000",
      "credit": { "amountInMinorUnits": "100000", "currency": "USD" }
    }
  ]
}

# Get all entries
GET /v1/journal-entries

# Get all balances
GET /v1/balances

# Verify accounting equation
GET /v1/verify
```

---

## 🧪 Testing

```bash
# Run tests
npm test

# Watch mode
npm run test:watch

# UI mode
npm run test:ui
```

Tests are organized by layer:
- `tests/engine/` - Pure accounting logic (no I/O)
- `tests/application/` - Use case tests
- `tests/adapters/` - Adapter contract tests

---

## 🔒 Accounting Invariants

OpenBooks enforces these non-negotiable rules:

1. **Double-entry balance**: Debits = Credits (always)
2. **Immutability**: Journal entries are append-only
3. **Exact arithmetic**: No floats for money (uses bigint)
4. **Currency explicit**: All amounts have a currency
5. **Deterministic**: Same inputs → same outputs (replayable)

---

## 🛠️ Extending OpenBooks

### Add a New Storage Adapter

Implement `IStoragePort`:

```typescript
import { IStoragePort } from './application/IStoragePort.js';

export class PostgresAdapter implements IStoragePort {
  // Implement all methods
}
```

### Add a New UI

The API is the stable contract. Build any UI:
- Web app (React, Vue, Svelte)
- Desktop app (Electron, Tauri)
- Mobile app (React Native)

---

## 📖 Learn More

- [Architecture Decision Records](./docs/adr/) (coming soon)
- [API Specification](./docs/api.md) (coming soon)
- [Contributing Guide](./CONTRIBUTING.md) (coming soon)

---

## 📜 License

ISC License - See [LICENSE](./LICENSE)

---

**Built with discipline. Designed for decades.**

