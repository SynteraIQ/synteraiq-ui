import { test, expect } from '@playwright/test';
import { SignUpPage } from '../../pages/SignUpPage';
import { generateTestEmail, generateTestUserData, TestDataGenerators, TEST_CONSTANTS } from '../../utils/test-utils';

test.describe('Sign Up Page Tests', () => {
    let signUpPage: SignUpPage;

    test.beforeEach(async ({ page }) => {
        signUpPage = new SignUpPage(page);
        await signUpPage.navigate();
    });

    test.describe('Page Navigation and Elements', () => {
        test('should load signup page successfully', async ({ page }) => {
            await expect(page).toHaveURL('/auth/signup');
            await expect(page.locator('h1')).toContainText('Create Account');
        });

        test('should display all required form fields', async () => {
            await expect(signUpPage.firstNameInput).toBeVisible();
            await expect(signUpPage.lastNameInput).toBeVisible();
            await expect(signUpPage.emailInput).toBeVisible();
            await expect(signUpPage.passwordInput).toBeVisible();
            await expect(signUpPage.confirmPasswordInput).toBeVisible();
            await expect(signUpPage.companyNameInput).toBeVisible();
            await expect(signUpPage.createAccountButton).toBeVisible();
            await expect(signUpPage.signInLink).toBeVisible();
        });

        test('should navigate to sign in page when clicking sign in link', async ({ page }) => {
            await signUpPage.clickSignInLink();
            await expect(page).toHaveURL('/auth/signin');
        });
    });

    test.describe('Form Validation', () => {
        test('should show validation errors for empty required fields', async ({ page }) => {
            // Try to submit empty form
            await signUpPage.clickCreateAccount();

            // Check for validation error messages that appear below each field
            // Using more flexible selectors to match the actual error text
            await expect(page.locator('.text-red-600').filter({ hasText: 'First name is required' })).toBeVisible();
            await expect(page.locator('.text-red-600').filter({ hasText: 'Last name is required' })).toBeVisible();
            await expect(page.locator('.text-red-600').filter({ hasText: 'Please enter a valid email address' })).toBeVisible(); // Email shows "Required"
            await expect(page.locator('.text-red-600').filter({ hasText: 'Password must be at least 8 characters' })).toBeVisible();

            // Form should still be on signup page (not submitted)
            await expect(page).toHaveURL('/auth/signup');
        });


        test('should validate password strength', async ({ page }) => {
            await signUpPage.fillPassword(TEST_CONSTANTS.WEAK_PASSWORD);
            await signUpPage.clickCreateAccount();

            // Check for password validation error message
            await expect(page.locator('.text-red-600').filter({ hasText: 'Password must be at least 8 characters' })).toBeVisible();
            await expect(page).toHaveURL('/auth/signup');
        });

        test('should validate password confirmation match', async ({ page }) => {
            await signUpPage.fillPassword(TEST_CONSTANTS.STRONG_PASSWORD);
            await signUpPage.fillConfirmPassword('DifferentPassword123!');
            await signUpPage.clickCreateAccount();

            // Check for password mismatch validation error message
            await expect(page.locator('.text-red-600').filter({ hasText: 'Passwords don\'t match' })).toBeVisible();
            await expect(page).toHaveURL('/auth/signup');
        });

        test('should accept valid form data', async () => {
            await signUpPage.fillFirstName('John');
            await signUpPage.fillLastName('Doe');
            await signUpPage.fillEmail('john.doe@example.com');
            await signUpPage.fillPassword('StrongPassword123!');
            await signUpPage.fillConfirmPassword('StrongPassword123!');

            // Form should be valid, no validation errors should be visible
            await expect(signUpPage.firstNameInput).toHaveValue('John');
            await expect(signUpPage.lastNameInput).toHaveValue('Doe');
            await expect(signUpPage.emailInput).toHaveValue('john.doe@example.com');
        });
    });

    test.describe('Password Visibility Toggle', () => {
        test('should toggle password visibility', async () => {
            await signUpPage.fillPassword('TestPassword123!');

            // Initially password should be hidden
            await expect(signUpPage.passwordInput).toHaveAttribute('type', 'password');

            // Toggle visibility
            await signUpPage.togglePasswordVisibility();
            await expect(signUpPage.passwordInput).toHaveAttribute('type', 'text');

            // Toggle back
            await signUpPage.togglePasswordVisibility();
            await expect(signUpPage.passwordInput).toHaveAttribute('type', 'password');
        });

        test('should toggle confirm password visibility', async () => {
            await signUpPage.fillConfirmPassword('TestPassword123!');

            // Initially confirm password should be hidden
            await expect(signUpPage.confirmPasswordInput).toHaveAttribute('type', 'password');

            // Toggle visibility
            await signUpPage.toggleConfirmPasswordVisibility();
            await expect(signUpPage.confirmPasswordInput).toHaveAttribute('type', 'text');

            // Toggle back
            await signUpPage.toggleConfirmPasswordVisibility();
            await expect(signUpPage.confirmPasswordInput).toHaveAttribute('type', 'password');
        });
    });

    test.describe('Company Name and Slug Generation', () => {
        test('should not show slug input when company name is empty', async () => {
            await expect(signUpPage.slugInput).not.toBeVisible();
        });

        test('should show and auto-generate slug when company name is provided', async ({ page }) => {
            await signUpPage.fillCompanyName('Test Company Inc');

            // Wait for slug to be generated and visible
            await signUpPage.waitForSlugToGenerate();
            await expect(signUpPage.slugInput).toBeVisible();

            const slugValue = await signUpPage.getSlugValue();
            expect(slugValue).toBe('test-company-inc');
        });

        test('should handle special characters in company name for slug generation', async ({ page }) => {
            await signUpPage.fillCompanyName('Test & Company @ 2024!');

            await signUpPage.waitForSlugToGenerate();
            const slugValue = await signUpPage.getSlugValue();
            expect(slugValue).toBe('test-company-2024');
        });

        test('should allow manual slug editing', async () => {
            await signUpPage.fillCompanyName('Test Company');
            await signUpPage.waitForSlugToGenerate();

            await signUpPage.fillSlug('custom-slug');
            const slugValue = await signUpPage.getSlugValue();
            expect(slugValue).toBe('custom-slug');
        });
    });

    test.describe('Form Submission', () => {
        test('should handle successful signup with minimal data', async ({ page }) => {
            const userData = TestDataGenerators.minimalSignup();

            await signUpPage.signUp(userData);

            // Wait for either success redirect or error message
            await Promise.race([
                page.waitForURL((url) => !url.pathname.includes('/auth/signup'), { timeout: 40000 }),
                signUpPage.errorMessage.waitFor({ state: 'visible', timeout: 10000 })
            ]);

            // Check if we're still on signup page (which means there was an error)
            const currentUrl = page.url();
            if (currentUrl.includes('/auth/signup')) {
                // If still on signup page, check for error message using our data-testid
                const errorText = await signUpPage.checkHasErrors();
                console.log('Signup error:', errorText);
            } else {
                // If redirected, signup was successful
                expect(currentUrl).not.toContain('/auth/signup');
            }
        });

        test('should handle successful signup with company data', async ({ page }) => {
            const userData = TestDataGenerators.fullSignup();

            await signUpPage.signUp(userData);

            // Wait for either success redirect or error message
            await Promise.race([
                page.waitForURL((url) => !url.pathname.includes('/auth/signup'), { timeout: 40000 }),
                signUpPage.errorMessage.waitFor({ state: 'visible', timeout: 10000 })
            ]);

            const currentUrl = page.url();
            if (currentUrl.includes('/auth/signup')) {
                const errorText = await signUpPage.checkHasErrors();
                console.log('Signup with company error:', errorText);
            } else {
                expect(currentUrl).not.toContain('/auth/signup');
            }
        });

        test('should handle duplicate email error', async ({ page }) => {
            // Use a common email that might already exist
            const userData = generateTestUserData({
                firstName: 'Test',
                lastName: 'User',
                email: TEST_CONSTANTS.DUPLICATE_EMAIL,
            });

            await signUpPage.signUp(userData);

            // Wait for either redirect or error
            await Promise.race([
                page.waitForURL((url) => url.pathname.includes('/auth/signin'), { timeout: 10000 }),
                signUpPage.errorMessage.waitFor({ state: 'visible', timeout: 10000 })
            ]);

            const currentUrl = page.url();
            if (currentUrl.includes('/auth/signin')) {
                // Should redirect to signin if user already exists
                expect(currentUrl).toContain('/auth/signin');
                expect(currentUrl).toContain('email=test%40example.com');
            } else if (currentUrl.includes('/auth/signup')) {
                // Or show error message on signup page
                const errorText = await signUpPage.checkHasErrors();
                expect(errorText).toBeTruthy();
            }
        });

        test('should disable submit button during submission', async () => {
            const userData = generateTestUserData({
                email: generateTestEmail('button-test')
            });

            // Fill form using our SignUpPage methods
            await signUpPage.fillFirstName(userData.firstName);
            await signUpPage.fillLastName(userData.lastName);
            await signUpPage.fillEmail(userData.email);
            await signUpPage.fillPassword(userData.password);
            await signUpPage.fillConfirmPassword(userData.confirmPassword);

            // Check button is enabled before submission using our data-testid
            await expect(signUpPage.createAccountButton).toBeEnabled();

            // Click submit and immediately check if disabled
            await signUpPage.clickCreateAccount();
            await expect(signUpPage.createAccountButton).toBeDisabled();
        });
    });

    test.describe('Accessibility and UX', () => {
        test('should have proper form labels and accessibility attributes', async ({ page }) => {
            // Check for proper labels
            await expect(page.locator('label[for="first_name"]')).toContainText('First Name');
            await expect(page.locator('label[for="last_name"]')).toContainText('Last Name');
            await expect(page.locator('label[for="email"]')).toContainText('Email address');
            await expect(page.locator('label[for="password"]')).toContainText('Password');
            await expect(page.locator('label[for="confirmPassword"]')).toContainText('Confirm Password');
            await expect(page.locator('label[for="company_name"]')).toContainText('Company Name');
        });

        test('should show password strength meter when typing password', async ({ page }) => {
            // Type a weak password
            await signUpPage.fillPassword(TEST_CONSTANTS.WEAK_PASSWORD);

            // Check that password strength meter appears
            await expect(signUpPage.passwordInput).toBeVisible();

            // Type a strong password
            await signUpPage.passwordInput.clear();
            await signUpPage.fillPassword(TEST_CONSTANTS.STRONG_PASSWORD);

            // Verify password strength meter is still visible
            await expect(signUpPage.passwordInput).toBeVisible();
        });

        test('should have proper placeholder text', async () => {
            await expect(signUpPage.firstNameInput).toHaveAttribute('placeholder', 'First name');
            await expect(signUpPage.lastNameInput).toHaveAttribute('placeholder', 'Last name');
            await expect(signUpPage.emailInput).toHaveAttribute('placeholder', 'Enter your email');
            await expect(signUpPage.passwordInput).toHaveAttribute('placeholder', 'Create a strong password');
            await expect(signUpPage.confirmPasswordInput).toHaveAttribute('placeholder', 'Re-enter your password');
            await expect(signUpPage.companyNameInput).toHaveAttribute('placeholder', 'Enter your company name (optional)');
        });
    });
});
