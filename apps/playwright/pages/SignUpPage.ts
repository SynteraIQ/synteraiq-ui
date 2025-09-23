import { Page, Locator } from '@playwright/test';

export class SignUpPage {
    readonly page: Page;
    readonly firstNameInput: Locator;
    readonly lastNameInput: Locator;
    readonly emailInput: Locator;
    readonly passwordInput: Locator;
    readonly confirmPasswordInput: Locator;
    readonly companyNameInput: Locator;
    readonly slugInput: Locator;
    readonly passwordToggleButton: Locator;
    readonly confirmPasswordToggleButton: Locator;
    readonly createAccountButton: Locator;
    readonly errorMessage: Locator;
    readonly signInLink: Locator;

    constructor(page: Page) {
        this.page = page;
        this.firstNameInput = page.locator('[data-testid="test-first-name-input"]');
        this.lastNameInput = page.locator('[data-testid="test-last-name-input"]');
        this.emailInput = page.locator('[data-testid="test-email-input"]');
        this.passwordInput = page.locator('[data-testid="test-password-input"]');
        this.confirmPasswordInput = page.locator('[data-testid="test-confirm-password-input"]');
        this.companyNameInput = page.locator('[data-testid="test-company-name-input"]');
        this.slugInput = page.locator('[data-testid="test-slug-input"]');
        this.passwordToggleButton = page.locator('[data-testid="test-password-toggle-button"]');
        this.confirmPasswordToggleButton = page.locator('[data-testid="test-confirm-password-toggle-button"]');
        this.createAccountButton = page.locator('[data-testid="test-create-account-button"]');
        this.errorMessage = page.locator('[data-testid="test-error-message"]');
        this.signInLink = page.locator('[data-testid="test-signin-link"]');
    }

    async navigate() {
        await this.page.goto('/auth/signup');
    }

    async fillFirstName(firstName: string) {
        await this.firstNameInput.fill(firstName);
    }

    async fillLastName(lastName: string) {
        await this.lastNameInput.fill(lastName);
    }

    async fillEmail(email: string) {
        await this.emailInput.fill(email);
    }

    async fillPassword(password: string) {
        await this.passwordInput.fill(password);
    }

    async fillConfirmPassword(confirmPassword: string) {
        await this.confirmPasswordInput.fill(confirmPassword);
    }

    async fillCompanyName(companyName: string) {
        await this.companyNameInput.fill(companyName);
    }

    async fillSlug(slug: string) {
        await this.slugInput.fill(slug);
    }

    async togglePasswordVisibility() {
        await this.passwordToggleButton.click();
    }

    async toggleConfirmPasswordVisibility() {
        await this.confirmPasswordToggleButton.click();
    }

    async clickCreateAccount() {
        await this.createAccountButton.click();
    }

    async clickSignInLink() {
        await this.signInLink.click();
    }

    async signUp(userData: {
        firstName: string;
        lastName: string;
        email: string;
        password: string;
        confirmPassword: string;
        companyName?: string;
    }) {
        await this.fillFirstName(userData.firstName);
        await this.fillLastName(userData.lastName);
        await this.fillEmail(userData.email);
        await this.fillPassword(userData.password);
        await this.fillConfirmPassword(userData.confirmPassword);

        if (userData.companyName) {
            await this.fillCompanyName(userData.companyName);
        }

        await this.clickCreateAccount();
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

    async waitForSlugToGenerate() {
        // Wait for the slug input to become visible and have a value
        await this.slugInput.waitFor({ state: 'visible', timeout: 5000 });
        await this.page.waitForFunction(() => {
            const slugInput = document.querySelector('[data-testid="test-slug-input"]') as HTMLInputElement;
            return slugInput && slugInput.value.length > 0;
        }, { timeout: 5000 });
    }

    async getSlugValue() {
        return await this.slugInput.inputValue();
    }

    async isSlugInputVisible() {
        return await this.slugInput.isVisible();
    }
}
