# Playwright Test Automation Project - Claude Guidelines

## Project Overview
This is a Playwright test automation project for the SynteraIQ/BeezOps web application. The project uses TypeScript and follows the Page Object Model (POM) design pattern for maintainable and scalable test automation.

## Project Structure
```
synteraiq-playwright/
├── pages/              # Page Object Model classes
├── tests/              # Test specifications
├── .env                # Environment variables (copy from .env.example)
└── playwright.config.ts # Playwright configuration
```

## Core Development Principles

### 1. ALWAYS Use Page Object Model Pattern
- **Create page objects in the `pages/` directory for EVERY page or component**
- Each page class should encapsulate all interactions with that page
- Never put element selectors or page interactions directly in test files
- Page objects should be the single source of truth for page elements and actions

### 2. Page Object Model Best Practices

#### Structure
```typescript
// Example: pages/ExamplePage.ts
import { Page, Locator } from '@playwright/test';

export class ExamplePage {
  readonly page: Page;
  // Define all locators as readonly properties
  readonly submitButton: Locator;
  readonly emailInput: Locator;
  
  constructor(page: Page) {
    this.page = page;
    // Initialize locators in constructor using data-testid when available
    this.submitButton = page.locator('[data-testid="submit-button"]');
    this.emailInput = page.locator('#email');
  }
  
  // Navigation methods
  async navigate() {
    await this.page.goto('/path');
  }
  
  // Action methods (click, fill, etc.)
  async fillEmail(email: string) {
    await this.emailInput.fill(email);
  }
  
  // Complex interactions combining multiple actions
  async submitForm(email: string) {
    await this.fillEmail(email);
    await this.submitButton.click();
  }
  
  // Assertion helper methods
  async isSubmitButtonVisible() {
    return await this.submitButton.isVisible();
  }
}
```

#### Key Rules for Page Objects
1. **One page object per page/component** - Don't combine multiple pages in one class
2. **All locators must be defined as readonly properties** in the class
3. **Prefer data-testid attributes** over CSS selectors for stability
4. **Create semantic action methods** (e.g., `signIn()` not just `clickButton()`)
5. **Keep page objects focused** - Only include elements and actions for that specific page
6. **Return useful values** from methods when needed for assertions in tests

### 3. Test Writing Guidelines

#### Test Structure
```typescript
// Example: tests/example.spec.ts
import { test, expect } from '@playwright/test';
import { ExamplePage } from '../pages/ExamplePage';

test.describe('Feature Name', () => {
  test.beforeEach(async ({ page }) => {
    // Common setup
    await page.goto('/');
  });
  
  test('should do something specific', async ({ page }) => {
    const examplePage = new ExamplePage(page);
    
    // Use page object methods
    await examplePage.fillEmail('test@example.com');
    await examplePage.submitForm();
    
    // Assertions
    expect(await examplePage.isSubmitButtonVisible()).toBeTruthy();
  });
});
```

#### Test Best Practices
1. **Group related tests** using `test.describe()`
2. **Use descriptive test names** that explain what is being tested
3. **One assertion focus per test** - Keep tests focused and atomic
4. **Use beforeEach/afterEach** for common setup/teardown
5. **Avoid hardcoded waits** - Use Playwright's built-in waiting mechanisms
6. **Make tests independent** - Each test should run in isolation

### 4. Locator Strategy (Priority Order)
1. **data-testid** attributes (most stable)
2. **Role-based selectors** (`getByRole()`)
3. **Text selectors** (`getByText()`) for user-visible text
4. **ID selectors** when unique
5. **CSS selectors** as last resort

### 5. Environment Configuration
- Use `.env` file for environment-specific variables
- Access via `process.env.VARIABLE_NAME`
- Never hardcode URLs, credentials, or environment-specific data

### 6. Common Commands
```bash
npm test                    # Run all tests
npm run test:ui            # Run tests with UI mode
npm run test:debug         # Debug mode
npm run test:headed        # Run with browser visible
npm run test:report        # View HTML report
npm run test:signin        # Run specific test file
```

### 7. When Adding New Features

#### Workflow for New Test Coverage
1. **First, create the Page Object**
   - Create new page class in `pages/` directory
   - Define all locators as properties
   - Implement action methods
   - Add any assertion helpers

2. **Then, write the tests**
   - Import the page object
   - Use only page object methods
   - Keep tests simple and focused

3. **Never skip the Page Object step**
   - Even for simple pages
   - Even for single-use components
   - Consistency is key for maintainability

### 8. Error Handling Patterns
```typescript
// In page objects
async waitForElement() {
  await this.element.waitFor({ state: 'visible', timeout: 5000 });
}

async safeClick() {
  await this.button.waitFor({ state: 'visible' });
  await this.button.click();
}

// In tests
test('handle errors gracefully', async ({ page }) => {
  const pageObj = new PageClass(page);
  
  try {
    await pageObj.riskyAction();
  } catch (error) {
    // Handle specific error cases
  }
});
```

### 9. Data Management
- Use test data factories or builders for complex data
- Keep test data close to tests when simple
- Use environment variables for environment-specific data
- Generate unique data when needed (timestamps, random strings)

### 10. Parallel Execution
- Tests are configured to run in parallel (`fullyParallel: true`)
- Ensure tests don't interfere with each other
- Use unique test data to avoid conflicts
- Consider test isolation requirements

## Important Reminders
1. **ALWAYS create page objects first** - Never write selectors directly in tests
2. **ALWAYS use semantic method names** - Methods should describe business actions
3. **ALWAYS follow existing patterns** - Consistency matters more than perfection
4. **NEVER hardcode environment-specific values** - Use environment variables
5. **NEVER use arbitrary waits** - Use Playwright's smart waiting

## Project Dependencies
- `@playwright/test`: Core Playwright test framework
- `dotenv`: Environment variable management
- `@types/node`: TypeScript Node.js types

## Configuration Notes
- Base URL is configured via `BASE_URL` environment variable
- Tests run against Chromium, Firefox, and WebKit by default
- HTML reporter is configured for test results
- Trace collection on first retry for debugging