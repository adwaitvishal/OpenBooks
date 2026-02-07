/**
 * AccountsScreen
 * 
 * Chart of Accounts screen - list and create accounts.
 */

import blessed from 'blessed';
import { BaseScreen } from './BaseScreen.js';
import type { NavigationContext } from '../types.js';

export class AccountsScreen extends BaseScreen {
  constructor(
    blessedScreen: blessed.Widgets.Screen,
    navigation: NavigationContext
  ) {
    super(blessedScreen, navigation, 'Chart of Accounts');
  }

  render(): void {
    if (!this.container) return;

    // Clear container
    this.container.children.forEach(child => this.container!.remove(child));

    // Title
    const title = this.createTitleBar('Chart of Accounts');
    this.container.append(title);

    // Placeholder content
    const content = blessed.box({
      top: 3,
      left: 2,
      width: '96%',
      height: '80%',
      border: {
        type: 'line',
      },
      style: {
        border: {
          fg: 'cyan',
        },
      },
      content: '\n  Chart of Accounts\n\n  (Implementation in progress...)\n\n  Press Esc to go back',
    });
    this.container.append(content);

    // Status bar
    const statusBar = this.createStatusBar(
      ' Esc: Back | n: New Account | h: Help'
    );
    this.container.append(statusBar);

    this.blessedScreen.render();
  }

  handleInput(_key: string, _data: any): void {
    // TODO: Implement account management
  }
}

