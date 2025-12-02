import { test, expect } from '@playwright/test';
import { SignInPage } from '../../pages/SignInPage';

test.describe('Sign In Page Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/auth/signin');
  });

  test('Quick Test Login button should redirect successfully', async ({ page }) => {
    const signInPage = new SignInPage(page);
    
    await signInPage.clickQuickTestLogin();
    
    await page.waitForURL((url) => !url.pathname.includes('/auth/signin'), {
      timeout: 10000,
      waitUntil: 'domcontentloaded'
    });
    
    const currentUrl = page.url();
    expect(currentUrl).not.toContain('/auth/signin');
  });
});