import { test as base, Page } from '@playwright/test';
import { SignInPage } from '../pages/SignInPage';

/**
 * Authentication fixture that provides a logged-in page for tests
 * Uses the Quick Test Login for faster test execution
 */

export interface AuthFixtures {
  /** A page that has been authenticated via quick test login */
  authenticatedPage: Page;
  /** Account slug to use in URLs (e.g., 'gmr' for /gmr/playbooks/capex) */
  accountSlug: string;
  /** Default playbook slug */
  playbookSlug: string;
}

export const test = base.extend<AuthFixtures>({
  accountSlug: ['gmr', { option: true }],
  playbookSlug: ['capex', { option: true }],

  authenticatedPage: async ({ page, accountSlug }, use) => {
    const signInPage = new SignInPage(page);

    // Navigate to sign in
    await signInPage.navigate();

    // Use quick test login for faster authentication
    await signInPage.clickQuickTestLogin();

    // Wait for redirect away from signin
    await page.waitForURL((url) => !url.pathname.includes('/auth/signin'), {
      timeout: 15000,
      waitUntil: 'domcontentloaded'
    });

    // Provide the authenticated page to the test
    await use(page);
  },
});

export { expect } from '@playwright/test';
