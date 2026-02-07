/**
 * ScreenManager
 * 
 * Manages screen navigation, routing, and lifecycle.
 * Maintains a navigation stack for back/forward navigation.
 */

import type { Screen, ScreenName, NavigationContext } from './types.js';
import type { AccountingService } from '../../application/AccountingService.js';

export class ScreenManager {
  private screens: Map<ScreenName, Screen> = new Map();
  private navigationStack: ScreenName[] = [];
  private currentScreen: Screen | null = null;
  private accountingService: AccountingService;

  constructor(accountingService: AccountingService) {
    this.accountingService = accountingService;
  }

  /**
   * Register a screen
   */
  registerScreen(name: ScreenName, screen: Screen): void {
    this.screens.set(name, screen);
  }

  /**
   * Navigate to a screen
   */
  goTo(screenName: ScreenName): void {
    const screen = this.screens.get(screenName);
    if (!screen) {
      throw new Error(`Screen not found: ${screenName}`);
    }

    // Unmount current screen
    if (this.currentScreen) {
      this.currentScreen.unmount();
    }

    // Add to navigation stack
    this.navigationStack.push(screenName);

    // Mount and render new screen
    this.currentScreen = screen;
    this.currentScreen.mount();
    this.currentScreen.render();
  }

  /**
   * Go back to previous screen
   */
  goBack(): void {
    if (this.navigationStack.length <= 1) {
      // Already at root, can't go back
      return;
    }

    // Remove current screen from stack
    this.navigationStack.pop();

    // Get previous screen
    const previousScreenName = this.navigationStack[this.navigationStack.length - 1];
    const previousScreen = this.screens.get(previousScreenName);

    if (!previousScreen) {
      throw new Error(`Previous screen not found: ${previousScreenName}`);
    }

    // Unmount current screen
    if (this.currentScreen) {
      this.currentScreen.unmount();
    }

    // Mount and render previous screen
    this.currentScreen = previousScreen;
    this.currentScreen.mount();
    this.currentScreen.render();
  }

  /**
   * Handle input and route to current screen
   */
  handleInput(key: string, data: any): void {
    if (this.currentScreen) {
      this.currentScreen.handleInput(key, data);
    }
  }

  /**
   * Get navigation context for screens
   */
  getNavigationContext(): NavigationContext {
    return {
      goTo: this.goTo.bind(this),
      goBack: this.goBack.bind(this),
      accountingService: this.accountingService,
    };
  }

  /**
   * Get current screen name
   */
  getCurrentScreenName(): ScreenName | null {
    if (this.navigationStack.length === 0) {
      return null;
    }
    return this.navigationStack[this.navigationStack.length - 1];
  }

  /**
   * Cleanup all screens
   */
  cleanup(): void {
    if (this.currentScreen) {
      this.currentScreen.unmount();
    }
    this.screens.clear();
    this.navigationStack = [];
    this.currentScreen = null;
  }
}

