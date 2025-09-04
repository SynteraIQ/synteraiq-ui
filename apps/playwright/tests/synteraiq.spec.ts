import { test, expect } from '@playwright/test';
import { SignInPage } from '../pages/SignInPage';
import { SynteraIQPage } from '../pages/SynteraIQPage';

// Skip tests for Firefox and WebKit due to Quick Test Login compatibility issues
test.describe('SynteraIQ Tests - Finance IQ', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'Quick Test Login only works in Chromium');
  
  let signInPage: SignInPage;
  let synteraIQPage: SynteraIQPage;

  test.beforeEach(async ({ page }) => {
    signInPage = new SignInPage(page);
    synteraIQPage = new SynteraIQPage(page);

    // Navigate to sign in page and authenticate
    await page.goto('/auth/signin');
    
    // Debug: Check if quick test button exists
    const buttonExists = await signInPage.quickTestButton.isVisible();
    console.log('Quick Test Button visible:', buttonExists);
    
    if (!buttonExists) {
      throw new Error('Quick Test Login button not found - check if test mode is enabled');
    }
    
    await signInPage.clickQuickTestLogin();
    
    // Wait for redirect away from signin
    await page.waitForURL((url) => !url.pathname.includes('/auth/signin'), {
      timeout: 15000,
      waitUntil: 'domcontentloaded'
    });
    
    // Navigate to SynteraIQ page
    await page.goto('/synteraiq');
    await page.waitForLoadState('domcontentloaded');
    
    // Wait for page elements to be visible
    await synteraIQPage.waitForPageLoad();
  });

  test('should display SynteraIQ page with Finance IQ module', async () => {
    // Verify page title and description
    const title = await synteraIQPage.getPageTitle();
    expect(title).toBe('Unified AI Platform');

    const description = await synteraIQPage.getPageDescription();
    expect(description).toContain('Simplifying capital approvals');

    // Verify Finance IQ card and CapEx sub-module are visible
    await expect(synteraIQPage.financeIQCard).toBeVisible();
    await expect(synteraIQPage.capexSubModule).toBeVisible();
    
    // Verify Finance IQ card contains correct text
    const financeCardText = await synteraIQPage.financeIQCard.textContent();
    expect(financeCardText).toContain('₹');
    expect(financeCardText).toContain('Finance IQ');
  });

  test('should navigate to CapEx when clicking Finance IQ card', async ({ page }) => {
    // Click on Finance IQ card
    await synteraIQPage.clickFinanceIQ();
    
    // Wait for navigation
    await page.waitForTimeout(2000);
    
    // Verify navigation to CapEx page
    expect(page.url()).toContain('/finance/capex');
  });

  test('should navigate to CapEx when clicking CapEx sub-module', async ({ page }) => {
    // Click on CapEx submodule
    await synteraIQPage.clickCapexSubModule();
    
    // Wait for navigation
    await page.waitForTimeout(2000);
    
    // Verify navigation to CapEx page
    expect(page.url()).toContain('/finance/capex');
  });

  test('should have functional search input', async () => {
    // Verify search input is visible
    await expect(synteraIQPage.inputPlaceholder).toBeVisible();
    
    // Type in the search box
    const searchQuery = 'CapEx approvals';
    await synteraIQPage.inputPlaceholder.fill(searchQuery);
    
    // Verify the search query was entered
    const inputValue = await synteraIQPage.inputPlaceholder.inputValue();
    expect(inputValue).toBe(searchQuery);
  });
});