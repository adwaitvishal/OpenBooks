# OpenBooks TUI Architecture

## Design Philosophy

The TUI (Terminal User Interface) is a **reference client adapter** that demonstrates how to build UIs on top of OpenBooks. It follows these principles:

1. **TUI is an adapter** - It depends on Application layer, never the reverse
2. **Thin presentation layer** - All business logic stays in the engine/application
3. **Keyboard-first** - Optimized for power users and efficiency
4. **Composable screens** - Each screen is independent and focused
5. **No business logic** - TUI only handles rendering and user input

---

## Architecture Layers

```
┌─────────────────────────────────────────────────────┐
│                  User (Keyboard)                    │
└─────────────────────┬───────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────┐
│                   TUI App                           │
│  • Boot & lifecycle                                 │
│  • Screen routing                                   │
│  • Global keyboard shortcuts                        │
└─────────────────────┬───────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────┐
│               Screen Manager                        │
│  • Active screen tracking                           │
│  • Navigation stack (back/forward)                  │
│  • Screen transitions                               │
└─────────────────────┬───────────────────────────────┘
                      │
        ┌─────────────┼─────────────┐
        │             │             │
┌───────▼──────┐ ┌───▼────┐ ┌─────▼──────┐
│  Dashboard   │ │Accounts│ │Post Trans. │  ... (Screens)
└───────┬──────┘ └───┬────┘ └─────┬──────┘
        │            │             │
        │    ┌───────┴─────────┐   │
        │    │                 │   │
┌───────▼────▼─────┐   ┌───────▼───▼──────┐
│   Components     │   │  AccountingService│
│  • Table         │   │  (Application)    │
│  • Form          │   └───────────────────┘
│  • Menu          │
│  • StatusBar     │
└──────────────────┘
```

---

## Component Hierarchy

### 1. **TUIApp** (Entry Point)
- Initializes AccountingService
- Sets up terminal (blessed/ink)
- Manages global state
- Routes keyboard shortcuts
- Handles graceful shutdown

### 2. **ScreenManager**
- Maintains navigation stack
- Switches between screens
- Handles back/forward navigation
- Manages screen lifecycle (mount/unmount)

### 3. **Screens** (Views)

Each screen is a focused view for a specific task:

#### **Dashboard**
- Main menu
- Quick stats (total accounts, entries, equation status)
- Navigation to other screens

#### **Chart of Accounts**
- List all accounts (table)
- Create new account (form)
- View account hierarchy

#### **Post Transaction**
- Multi-step form:
  1. Entry metadata (date, description)
  2. Add line items (account, debit/credit)
  3. Review & confirm
- Real-time balance validation

#### **View Ledger**
- List all journal entries (table)
- Filter by account
- View entry details

#### **Balances**
- Show all account balances (table)
- Verify accounting equation
- Export to CSV (future)

### 4. **Components** (Reusable UI)

#### **Table**
- Renders tabular data
- Sortable columns
- Pagination
- Row selection

#### **Form**
- Input fields (text, number, select)
- Validation
- Submit/cancel

#### **Menu**
- Vertical menu list
- Keyboard navigation
- Selection callback

#### **StatusBar**
- Bottom bar with help text
- Current screen name
- Keyboard shortcuts

---

## Data Flow

### User Action → Engine

```
User presses key
    │
    ▼
TUIApp captures input
    │
    ▼
ScreenManager routes to active screen
    │
    ▼
Screen handles input
    │
    ├─► Updates local UI state (if needed)
    │
    └─► Calls AccountingService method
            │
            ▼
        AccountingService orchestrates
            │
            ▼
        Engine validates & executes
            │
            ▼
        Storage persists
            │
            ▼
        Screen re-renders with new data
```

### Example: Posting a Transaction

```
1. User navigates to "Post Transaction" screen
2. Form renders with empty fields
3. User fills in:
   - Date: 2024-01-01
   - Description: "Initial capital"
   - Line 1: Account 1000 (Cash), Debit $10,000
   - Line 2: Account 3000 (Equity), Credit $10,000
4. User presses Enter to submit
5. Screen calls: accountingService.postJournalEntry(entryData)
6. Engine validates double-entry balance
7. Storage persists entry
8. Screen shows success message
9. User returns to Dashboard
```

---

## Keyboard Shortcuts

### Global (Any Screen)
- `q` - Quit application
- `h` - Show help
- `Esc` - Go back / Cancel
- `Ctrl+C` - Force quit

### Navigation
- `1` - Dashboard
- `2` - Chart of Accounts
- `3` - Post Transaction
- `4` - View Ledger
- `5` - Balances

### Screen-Specific
- `↑/↓` - Navigate lists/tables
- `Enter` - Select / Confirm
- `Tab` - Next field (forms)
- `Shift+Tab` - Previous field (forms)
- `n` - New (create account/entry)
- `/` - Search/filter

---

## Technology Choice

**Option 1: blessed** (Recommended)
- Low-level terminal control
- Full control over rendering
- Lightweight
- Stable, mature

**Option 2: ink** (React-based)
- React components for terminal
- Familiar to React developers
- More abstraction
- Heavier dependency

**Decision: Use blessed** for maximum control and minimal dependencies.

---

## File Structure

```
src/adapters/tui/
├── index.ts                 # TUI entry point
├── TUIApp.ts                # Main application
├── ScreenManager.ts         # Screen routing
│
├── screens/
│   ├── DashboardScreen.ts
│   ├── AccountsScreen.ts
│   ├── PostTransactionScreen.ts
│   ├── LedgerScreen.ts
│   └── BalancesScreen.ts
│
├── components/
│   ├── Table.ts
│   ├── Form.ts
│   ├── Menu.ts
│   └── StatusBar.ts
│
└── types.ts                 # TUI-specific types
```

---

## Design Constraints

### ✅ What TUI Should Do
- Render data from AccountingService
- Capture user input
- Validate input format (before sending to engine)
- Show error messages from engine
- Provide keyboard navigation

### ❌ What TUI Should NOT Do
- Perform accounting calculations
- Validate double-entry balance (engine does this)
- Store state (except UI state like "current screen")
- Import from `src/engine` directly (use Application layer)
- Contain business logic

---

## State Management

**TUI State** (UI-only):
- Current screen
- Navigation history
- Form field values (temporary)
- Selected row in table
- Error/success messages

**Application State** (from AccountingService):
- Chart of accounts
- Journal entries
- Account balances

**Rule**: TUI never caches application state. Always query fresh from AccountingService.

---

**TUI is a thin adapter. The engine is the source of truth.**

