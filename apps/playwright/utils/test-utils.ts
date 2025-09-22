/**
 * Playwright Test Utilities
 * Common utilities for test data generation and test helpers
 */

/**
 * Generates a unique test email address with a consistent prefix
 * @param prefix - Optional prefix for the email (default: 'test.email.playwright')
 * @returns A unique email address for testing
 */
export function generateTestEmail(prefix: string = 'test.email.playwright'): string {
  const timestamp = Date.now();
  const randomSuffix = Math.random().toString(36).substring(2, 8);
  return `${prefix}.${timestamp}.${randomSuffix}@example.com`;
}

/**
 * Generates test user data with unique email
 * @param overrides - Optional overrides for specific fields
 * @returns Complete user data object for signup tests
 */
export function generateTestUserData(overrides: Partial<TestUserData> = {}): TestUserData {
  return {
    firstName: 'John',
    lastName: 'Doe',
    email: generateTestEmail(),
    password: 'StrongPassword123!',
    confirmPassword: 'StrongPassword123!',
    companyName: 'Test Company Ltd',
    ...overrides
  };
}

/**
 * Interface for test user data
 */
export interface TestUserData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
  companyName?: string;
}

/**
 * Common test data constants
 */
export const TEST_CONSTANTS = {
  STRONG_PASSWORD: 'StrongPassword123!',
  WEAK_PASSWORD: 'weak',
  INVALID_EMAIL: 'invalid-email',
  DUPLICATE_EMAIL: 'test@example.com', // Known email that might already exist
} as const;

/**
 * Generates a test company name with timestamp
 * @param baseName - Base company name (default: 'Test Company')
 * @returns Unique company name for testing
 */
export function generateTestCompanyName(baseName: string = 'Test Company'): string {
  const timestamp = Date.now();
  return `${baseName} ${timestamp}`;
}

/**
 * Sleep utility for tests that need to wait
 * @param ms - Milliseconds to wait
 */
export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Generates test data for different scenarios
 */
export const TestDataGenerators = {
  /**
   * Generate minimal signup data (required fields only)
   */
  minimalSignup: (): TestUserData => ({
    firstName: 'Jane',
    lastName: 'Smith',
    email: generateTestEmail('minimal'),
    password: TEST_CONSTANTS.STRONG_PASSWORD,
    confirmPassword: TEST_CONSTANTS.STRONG_PASSWORD,
  }),

  /**
   * Generate full signup data (including company)
   */
  fullSignup: (): TestUserData => ({
    firstName: 'Alice',
    lastName: 'Johnson',
    email: generateTestEmail('full'),
    password: TEST_CONSTANTS.STRONG_PASSWORD,
    confirmPassword: TEST_CONSTANTS.STRONG_PASSWORD,
    companyName: generateTestCompanyName(),
  }),

  /**
   * Generate data for validation testing
   */
  invalidData: (): Partial<TestUserData> => ({
    firstName: '',
    lastName: '',
    email: '',
    password: TEST_CONSTANTS.WEAK_PASSWORD,
    confirmPassword: 'different-password',
  }),
} as const;
