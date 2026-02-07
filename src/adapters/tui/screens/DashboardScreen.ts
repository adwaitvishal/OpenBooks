/**
 * DashboardScreen
 * 
 * Main dashboard with menu and quick stats.
 */

import blessed from 'blessed';
import { BaseScreen } from './BaseScreen.js';
import type { NavigationContext } from '../types.js';

export class DashboardScreen extends BaseScreen {
  private menu: blessed.Widgets.ListElement | null = null;

  constructor(
    blessedScreen: blessed.Widgets.Screen,
    navigation: NavigationContext
  ) {
    super(blessedScreen, navigation, 'Dashboard');
  }

  render(): void {
    if (!this.container) return;

    // Clear container
    this.container.children.forEach(child => this.container!.remove(child));

    // Title
    const title = this.createTitleBar('OpenBooks - Accounting Engine');
    this.container.append(title);

    // Stats box
    const statsBox = blessed.box({
      top: 3,
      left: 2,
      width: '50%',
      height: 8,
      border: {
        type: 'line',
      },
      style: {
        border: {
          fg: 'yellow',
        },
      },
      content: this.getStatsContent(),
    });
    this.container.append(statsBox);

    // Menu
    this.menu = blessed.list({
      top: 3,
      right: 2,
      width: '45%',
      height: 15,
      border: {
        type: 'line',
      },
      style: {
        border: {
          fg: 'cyan',
        },
        selected: {
          bg: 'blue',
          fg: 'white',
        },
        item: {
          fg: 'white',
        },
      },
      keys: true,
      vi: true,
      items: [
        '1. Chart of Accounts',
        '2. Post Transaction',
        '3. View Ledger',
        '4. Account Balances',
        '5. Verify Accounting Equation',
        '',
        'h. Help',
        'q. Quit',
      ],
    });

    this.menu.on('select', (_item, index) => {
      this.handleMenuSelection(index);
    });

    this.container.append(this.menu);
    this.menu.focus();

    // Status bar
    const statusBar = this.createStatusBar(
      ' ↑/↓: Navigate | Enter: Select | h: Help | q: Quit'
    );
    this.container.append(statusBar);

    this.blessedScreen.render();
  }

  private getStatsContent(): string {
    // TODO: Get real stats from AccountingService
    return `
  Quick Stats:
  
  Total Accounts: 0
  Journal Entries: 0
  
  Status: Ready
    `;
  }

  private handleMenuSelection(index: number): void {
    switch (index) {
      case 0: // Chart of Accounts
        this.navigation.goTo('accounts');
        break;
      case 1: // Post Transaction
        this.navigation.goTo('post-transaction');
        break;
      case 2: // View Ledger
        this.navigation.goTo('ledger');
        break;
      case 3: // Account Balances
        this.navigation.goTo('balances');
        break;
      case 4: // Verify Accounting Equation
        this.verifyAccountingEquation();
        break;
      case 6: // Help
        // Help is handled globally
        break;
      case 7: // Quit
        process.exit(0);
        break;
    }
  }

  private async verifyAccountingEquation(): Promise<void> {
    try {
      const result = await this.navigation.accountingService.verifyAccountingEquation();
      if (result.isValid) {
        this.showSuccess('Accounting equation is balanced! ✓');
      } else {
        this.showError(`Accounting equation is NOT balanced!\nDifference: ${result.difference}`);
      }
    } catch (error) {
      this.showError(error instanceof Error ? error.message : 'Unknown error');
    }
  }

  handleInput(_key: string, _data: any): void {
    // Input is handled by the menu widget
  }

  mount(): void {
    super.mount();
    this.render();
  }
}

