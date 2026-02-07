# OpenBooks Architecture

## Design Philosophy

OpenBooks is **accounting infrastructure**, not an application. It follows these principles:

1. **Accounting is infrastructure** - The engine is pure, deterministic, UI-agnostic
2. **Interfaces are opinions** - The API is the product; UIs are reference implementations  
3. **Correctness beats features** - Double-entry invariants are non-negotiable
4. **Trust beats convenience** - All behavior is auditable and replayable

---

## Hexagonal Architecture (Ports & Adapters)

```
┌─────────────────────────────────────────────────────────┐
│                    ADAPTERS (Outside)                   │
│  ┌──────────┐  ┌──────────┐  ┌────────────────────┐   │
│  │ REST API │  │   TUI    │  │ Storage Adapters   │   │
│  │ (v1)     │  │ (Client) │  │ SQLite/Postgres/.. │   │
│  └────┬─────┘  └────┬─────┘  └─────────┬──────────┘   │
└───────┼─────────────┼──────────────────┼──────────────┘
        │             │                  │
        ▼             ▼                  ▼
┌─────────────────────────────────────────────────────────┐
│              APPLICATION LAYER (Orchestration)          │
│                                                         │
│  ┌─────────────────────────────────────────────────┐   │
│  │         AccountingService                       │   │
│  │  • createAccount()                              │   │
│  │  • postJournalEntry()                           │   │
│  │  • getBalance()                                 │   │
│  │  • verifyAccountingEquation()                   │   │
│  └─────────────────────────────────────────────────┘   │
│                         │                               │
│                         │ depends on                    │
│                         ▼                               │
│  ┌─────────────────────────────────────────────────┐   │
│  │         IStoragePort (Interface)                │   │
│  │  Implemented by: SQLite, Postgres, etc.         │   │
│  └─────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
                         │
                         │ uses
                         ▼
┌─────────────────────────────────────────────────────────┐
│                ENGINE (Pure Domain Logic)               │
│                                                         │
│  ┌──────────┐  ┌──────────┐  ┌──────────────────┐     │
│  │  Money   │  │ Account  │  │  JournalEntry    │     │
│  │          │  │          │  │                  │     │
│  │ • Exact  │  │ • Types  │  │ • Immutable      │     │
│  │ • BigInt │  │ • Normal │  │ • Balanced       │     │
│  │ • No $   │  │   Balance│  │ • Double-entry   │     │
│  └──────────┘  └──────────┘  └──────────────────┘     │
│                                                         │
│  ┌──────────────────┐  ┌──────────────────────────┐   │
│  │ ChartOfAccounts  │  │       Ledger             │   │
│  │                  │  │                          │   │
│  │ • Account        │  │ • Event sourcing         │   │
│  │   registry       │  │ • Balance calculation    │   │
│  │ • Hierarchy      │  │ • Accounting equation    │   │
│  └──────────────────┘  └──────────────────────────┘   │
│                                                         │
│  NO I/O • NO SIDE EFFECTS • DETERMINISTIC • TESTABLE   │
└─────────────────────────────────────────────────────────┘
```

---

## Layer Responsibilities

### 🧮 Engine Layer (`src/engine/`)

**Pure accounting domain - the heart of OpenBooks**

- **Money**: Exact arithmetic using BigInt (no floats), currency-explicit
- **Account**: Account types (Asset, Liability, Equity, Revenue, Expense)
- **JournalEntry**: Immutable, double-entry balanced transactions
- **ChartOfAccounts**: Account registry with hierarchy
- **Ledger**: Event-sourced balance calculation

**Rules:**
- ✅ Pure functions, immutable data
- ✅ No I/O, no side effects
- ✅ No dependencies on Application or Adapters
- ❌ Never import from `../application` or `../adapters`

### ⚙️ Application Layer (`src/application/`)

**Use cases and orchestration**

- **AccountingService**: Coordinates engine + storage
- **IStoragePort**: Interface for persistence (Hexagonal port)

**Rules:**
- ✅ Depends on Engine (domain logic)
- ✅ Defines ports (interfaces) for adapters
- ❌ Never depends on concrete adapters
- ❌ No UI logic, no HTTP, no database code

### 🔌 Adapters Layer (`src/adapters/`)

**External interfaces - pluggable implementations**

- **Storage** (`adapters/storage/`): SQLite, Postgres, MySQL, etc.
- **API** (`adapters/api/`): REST API (v1)
- **TUI** (`adapters/tui/`): Terminal UI (reference client)

**Rules:**
- ✅ Implements Application ports (IStoragePort)
- ✅ Depends on Application and Engine
- ✅ Swappable implementations
- ❌ Adapters never talk to each other directly

---

## Accounting Invariants (Non-Negotiable)

1. **Double-entry balance**: `Σ Debits = Σ Credits` (always)
2. **Immutability**: Journal entries are append-only
3. **Exact arithmetic**: No floats for money (BigInt minor units)
4. **Currency explicit**: All amounts have a currency
5. **Deterministic**: Same inputs → same outputs (replayable)
6. **Accounting equation**: `Assets = Liabilities + Equity`

These are **enforced by the engine** and cannot be violated.

---

## Data Flow

### Posting a Transaction

```
User/Client
    │
    ▼
REST API (Adapter)
    │
    ▼
AccountingService.postJournalEntry()
    │
    ├─► Ledger.postEntry() ──► Validates double-entry
    │                           Validates accounts exist
    │                           Appends to in-memory ledger
    │
    └─► IStoragePort.saveJournalEntry() ──► Persists to database
```

### Querying Balance

```
User/Client
    │
    ▼
REST API (Adapter)
    │
    ▼
AccountingService.getBalance(accountCode)
    │
    ▼
Ledger.getBalance(accountCode)
    │
    └─► Replays all journal entries
        Calculates balance from debits/credits
        Returns AccountBalance
```

---

## Extension Points

### Adding a New Storage Adapter

```typescript
import { IStoragePort } from './application/IStoragePort.js';

export class PostgresAdapter implements IStoragePort {
  async saveAccount(account: AccountData): Promise<void> { /* ... */ }
  async getAccount(code: string): Promise<AccountData | null> { /* ... */ }
  // ... implement all methods
}
```

### Adding a New UI

The REST API is the stable contract. Build any UI:
- Web (React, Vue, Svelte)
- Desktop (Electron, Tauri)
- Mobile (React Native)
- CLI (Commander, Inquirer)

---

## Testing Strategy

- **Engine tests** (`tests/engine/`): Pure logic, no I/O
- **Application tests** (`tests/application/`): Use case orchestration
- **Adapter tests** (`tests/adapters/`): Contract tests for ports

All storage adapters must pass the same contract test suite.

---

**Built with discipline. Designed for decades.**

