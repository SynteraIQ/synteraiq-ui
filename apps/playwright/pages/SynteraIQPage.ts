import { Page, Locator } from '@playwright/test';

export class SynteraIQPage {
  readonly page: Page;
  readonly pageTitle: Locator;
  readonly pageDescription: Locator;
  readonly domainIntelligenceSection: Locator;
  readonly financeIQCard: Locator;
  readonly capexSubModule: Locator;
  readonly inputPlaceholder: Locator;

  constructor(page: Page) {
    this.page = page;
    
    // Main page elements
    this.pageTitle = page.locator('[data-testid="synteraiq-page-title"]');
    this.pageDescription = page.locator('[data-testid="synteraiq-page-description"]');
    
    // Section headers
    this.domainIntelligenceSection = page.locator('[data-testid="domain-intelligence-section"]');
    
    // Finance IQ Card - The only active module (use text selector as primary)
    this.financeIQCard = page.locator('text=₹ Finance IQ').first();
    
    // CapEx sub-module - The only active sub-module
    this.capexSubModule = page.locator('text=CapEx IQ');
    
    // Input field
    this.inputPlaceholder = page.locator('input[placeholder*="Ask me"]');
  }

  async navigate() {
    await this.page.goto('/synteraiq');
  }

  async waitForPageLoad() {
    await this.pageTitle.waitFor({ state: 'visible' });
    await this.domainIntelligenceSection.waitFor({ state: 'visible' });
  }

  async clickFinanceIQ() {
    await this.financeIQCard.click();
  }

  async clickCapexSubModule() {
    await this.capexSubModule.click();
  }

  async verifyFinanceIQIsActive() {
    await this.financeIQCard.waitFor({ state: 'visible' });
    // Verify CapEx sub-module is visible
    await this.capexSubModule.waitFor({ state: 'visible' });
  }

  async verifyInputPlaceholder() {
    await this.inputPlaceholder.waitFor({ state: 'visible' });
    const placeholderText = await this.inputPlaceholder.getAttribute('placeholder');
    return placeholderText?.includes('Ask me: Show CapEx approvals');
  }

  async getPageTitle() {
    return await this.pageTitle.textContent();
  }

  async getPageDescription() {
    return await this.pageDescription.textContent();
  }
}
