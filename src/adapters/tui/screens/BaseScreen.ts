/**
 * BaseScreen
 * 
 * Abstract base class for all screens.
 * Provides common functionality and blessed screen access.
 */

import type blessed from 'blessed';
import type { Screen, NavigationContext } from '../types.js';

export abstract class BaseScreen implements Screen {
  protected blessedScreen: blessed.Widgets.Screen;
  protected navigation: NavigationContext;
  protected container: blessed.Widgets.BoxElement | null = null;

  constructor(
    blessedScreen: blessed.Widgets.Screen,
    navigation: NavigationContext,
    public readonly name: string
  ) {
    this.blessedScreen = blessedScreen;
    this.navigation = navigation;
  }

  /**
   * Create the main container for this screen
   */
  protected createContainer(): blessed.Widgets.BoxElement {
    return blessed.box({
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      style: {
        bg: 'black',
        fg: 'white',
      },
    });
  }

  /**
   * Create a status bar at the bottom
   */
  protected createStatusBar(text: string): blessed.Widgets.BoxElement {
    return blessed.box({
      bottom: 0,
      left: 0,
      width: '100%',
      height: 1,
      content: text,
      style: {
        bg: 'blue',
        fg: 'white',
      },
    });
  }

  /**
   * Create a title bar at the top
   */
  protected createTitleBar(title: string): blessed.Widgets.BoxElement {
    return blessed.box({
      top: 0,
      left: 0,
      width: '100%',
      height: 3,
      content: `\n  ${title}`,
      border: {
        type: 'line',
      },
      style: {
        border: {
          fg: 'cyan',
        },
        fg: 'cyan',
        bold: true,
      },
    });
  }

  /**
   * Show an error message
   */
  protected showError(message: string): void {
    const errorBox = blessed.box({
      top: 'center',
      left: 'center',
      width: '60%',
      height: 7,
      border: {
        type: 'line',
      },
      style: {
        border: {
          fg: 'red',
        },
        fg: 'red',
      },
      content: `\n  Error: ${message}\n\n  Press any key to continue...`,
    });

    this.blessedScreen.append(errorBox);
    errorBox.focus();

    errorBox.key(['escape', 'enter', 'space'], () => {
      this.blessedScreen.remove(errorBox);
      this.blessedScreen.render();
    });

    this.blessedScreen.render();
  }

  /**
   * Show a success message
   */
  protected showSuccess(message: string): void {
    const successBox = blessed.box({
      top: 'center',
      left: 'center',
      width: '60%',
      height: 7,
      border: {
        type: 'line',
      },
      style: {
        border: {
          fg: 'green',
        },
        fg: 'green',
      },
      content: `\n  ${message}\n\n  Press any key to continue...`,
    });

    this.blessedScreen.append(successBox);
    successBox.focus();

    successBox.key(['escape', 'enter', 'space'], () => {
      this.blessedScreen.remove(successBox);
      this.blessedScreen.render();
    });

    this.blessedScreen.render();
  }

  /**
   * Mount the screen (called when navigating to this screen)
   */
  mount(): void {
    if (!this.container) {
      this.container = this.createContainer();
      this.blessedScreen.append(this.container);
    }
  }

  /**
   * Unmount the screen (called when navigating away)
   */
  unmount(): void {
    if (this.container) {
      this.blessedScreen.remove(this.container);
      this.container = null;
    }
  }

  /**
   * Render the screen (must be implemented by subclasses)
   */
  abstract render(): void;

  /**
   * Handle input (must be implemented by subclasses)
   */
  abstract handleInput(key: string, data: any): void;
}

