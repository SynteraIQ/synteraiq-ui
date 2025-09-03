import { Page, Locator } from '@playwright/test';

export class SignInPage {
  readonly page: Page;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly quickTestButton: Locator;
  readonly continueButton: Locator;
  readonly errorMessage: Locator;
  readonly forgotPasswordLink: Locator;
  readonly signupLink: Locator;
  readonly googleLoginButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.emailInput = page.locator('#email');
    this.passwordInput = page.locator('#password');
    this.quickTestButton = page.locator('[data-testid="test-quick-login-button"]');
    this.continueButton = page.locator('[data-testid="test-continue-button"]');
    this.errorMessage = page.locator('[data-testid="test-error-message"]');
    this.forgotPasswordLink = page.locator('[data-testid="test-forgot-password-link"]');
    this.signupLink = page.locator('[data-testid="test-signup-link"]');
    this.googleLoginButton = page.locator('[data-testid="test-google-login-button"]');
  }

  async navigate() {
    await this.page.goto('/auth/signin');
  }

  async fillEmail(email: string) {
    await this.emailInput.fill(email);
  }

  async fillPassword(password: string) {
    await this.passwordInput.fill(password);
  }

  async clickQuickTestLogin() {
    await this.quickTestButton.click();
  }

  async clickContinue() {
    await this.continueButton.click();
  }

  async signIn(email: string, password: string) {
    await this.fillEmail(email);
    await this.fillPassword(password);
    await this.clickContinue();
  }

  async checkHasErrors() {
    console.log('Checking for error message...');
    
    try {
      await this.errorMessage.waitFor({ state: 'visible', timeout: 10000 });
      console.log('Error message element found and visible');
      
      const errorText = await this.errorMessage.textContent();
      console.log('Error text content:', errorText);
      
      const innerText = await this.errorMessage.innerText();
      console.log('Error inner text:', innerText);
      
      const isVisible = await this.errorMessage.isVisible();
      console.log('Error message is visible:', isVisible);
      
      return errorText ? errorText.trim() : null;
    } catch (error) {
      console.log('Error waiting for error message:', error);
      return null;
    }
  }
}