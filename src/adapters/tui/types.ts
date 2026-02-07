/**
 * TUI Type Definitions
 * 
 * Core types for the Terminal User Interface adapter.
 */

import type { AccountingService } from '../../application/AccountingService.js';

/**
 * Screen interface - all screens must implement this
 */
export interface Screen {
  name: string;
  render(): void;
  handleInput(key: string, data: any): void;
  mount(): void;
  unmount(): void;
}

/**
 * Screen names for navigation
 */
export type ScreenName = 
  | 'dashboard'
  | 'accounts'
  | 'post-transaction'
  | 'ledger'
  | 'balances';

/**
 * Navigation context passed to screens
 */
export interface NavigationContext {
  goTo: (screen: ScreenName) => void;
  goBack: () => void;
  accountingService: AccountingService;
}

/**
 * TUI Application configuration
 */
export interface TUIConfig {
  title: string;
  accountingService: AccountingService;
}

/**
 * Table column definition
 */
export interface TableColumn {
  key: string;
  label: string;
  width: number;
  align?: 'left' | 'center' | 'right';
}

/**
 * Form field definition
 */
export interface FormField {
  name: string;
  label: string;
  type: 'text' | 'number' | 'select';
  required?: boolean;
  options?: string[];
  validate?: (value: string) => string | null; // Returns error message or null
}

/**
 * Menu item definition
 */
export interface MenuItem {
  key: string;
  label: string;
  shortcut?: string;
  action: () => void;
}

