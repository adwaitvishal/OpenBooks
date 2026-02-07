/**
 * TUIApp
 * 
 * Main TUI application entry point.
 * Manages blessed screen, global keyboard shortcuts, and application lifecycle.
 */

import blessed from 'blessed';
import type { AccountingService } from '../../application/AccountingService.js';
import type { TUIConfig } from './types.js';
import { ScreenManager } from './ScreenManager.js';

export class TUIApp {
  private screen: blessed.Widgets.Screen;
  private screenManager: ScreenManager;
  private accountingService: AccountingService;
  private config: TUIConfig;

  constructor(config: TUIConfig) {
    this.config = config;
    this.accountingService = config.accountingService;
    this.screenManager = new ScreenManager(this.accountingService);

    // Initialize blessed screen
    this.screen = blessed.screen({
      smartCSR: true,
      title: config.title,
      fullUnicode: true,
    });

    this.setupGlobalKeyBindings();
  }

  /**
   * Set up global keyboard shortcuts
   */
  private setupGlobalKeyBindings(): void {
    // Quit application
    this.screen.key(['q', 'C-c'], () => {
      this.shutdown();
    });

    // Go back
    this.screen.key(['escape'], () => {
      this.screenManager.goBack();
    });

    // Navigation shortcuts
    this.screen.key(['1'], () => {
      this.screenManager.goTo('dashboard');
    });

    this.screen.key(['2'], () => {
      this.screenManager.goTo('accounts');
    });

    this.screen.key(['3'], () => {
      this.screenManager.goTo('post-transaction');
    });

    this.screen.key(['4'], () => {
      this.screenManager.goTo('ledger');
    });

    this.screen.key(['5'], () => {
      this.screenManager.goTo('balances');
    });

    // Help
    this.screen.key(['h', '?'], () => {
      this.showHelp();
    });
  }

  /**
   * Show help dialog
   */
  private showHelp(): void {
    const helpBox = blessed.box({
      top: 'center',
      left: 'center',
      width: '80%',
      height: '80%',
      border: {
        type: 'line',
      },
      style: {
        border: {
          fg: 'cyan',
        },
      },
      content: `
  OpenBooks - Keyboard Shortcuts

  Global:
    q, Ctrl+C  - Quit application
    Esc        - Go back / Cancel
    h, ?       - Show this help

  Navigation:
    1          - Dashboard
    2          - Chart of Accounts
    3          - Post Transaction
    4          - View Ledger
    5          - Balances

  Lists/Tables:
    ↑/↓        - Navigate items
    Enter      - Select item

  Forms:
    Tab        - Next field
    Shift+Tab  - Previous field
    Enter      - Submit
    Esc        - Cancel

  Press any key to close...
      `,
    });

    this.screen.append(helpBox);
    helpBox.focus();

    helpBox.key(['escape', 'enter', 'space'], () => {
      this.screen.remove(helpBox);
      this.screen.render();
    });

    this.screen.render();
  }

  /**
   * Get the blessed screen instance
   */
  getScreen(): blessed.Widgets.Screen {
    return this.screen;
  }

  /**
   * Get the screen manager
   */
  getScreenManager(): ScreenManager {
    return this.screenManager;
  }

  /**
   * Start the TUI application
   */
  async start(): Promise<void> {
    // Initialize accounting service
    await this.accountingService.initialize();

    // Navigate to dashboard
    this.screenManager.goTo('dashboard');

    // Render initial screen
    this.screen.render();
  }

  /**
   * Shutdown the application
   */
  shutdown(): void {
    this.screenManager.cleanup();
    this.screen.destroy();
    process.exit(0);
  }
}

