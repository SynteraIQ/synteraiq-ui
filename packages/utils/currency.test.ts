import { 
  formatCurrency, 
  formatCurrencyCompact, 
  formatCurrencyDetailed, 
  parseCurrency,
  type CurrencyFormatOptions 
} from './currency';

interface TestCase<T, R> {
  name: string;
  input: T;
  expected: R;
}

interface TestSuite {
  name: string;
  tests: TestCase<any, any>[];
}

function runTest<T, R>(testCase: TestCase<T, R>, testFn: (input: T) => R): boolean {
  try {
    const result = testFn(testCase.input);
    const passed = result === testCase.expected;
    
    console.log(`  ${passed ? '✅' : '❌'} ${testCase.name}`);
    if (!passed) {
      console.log(`    Expected: "${testCase.expected}"`);
      console.log(`    Got:      "${result}"`);
    }
    
    return passed;
  } catch (error) {
    console.log(`  ❌ ${testCase.name} - Error: ${error}`);
    return false;
  }
}

function runTestSuite(suite: TestSuite, testFn: (input: any) => any): void {
  console.log(`\n${suite.name}`);
  console.log('='.repeat(suite.name.length));
  
  let passed = 0;
  let total = suite.tests.length;
  
  for (const test of suite.tests) {
    if (runTest(test, testFn)) {
      passed++;
    }
  }
  
  console.log(`\nResults: ${passed}/${total} tests passed\n`);
}

// Test suites
const formatCurrencyTests: TestSuite = {
  name: 'formatCurrency Tests (INR Default)',
  tests: [
    // Basic INR formatting tests
    { name: 'formats 0 as INR 0', input: 0, expected: 'INR 0' },
    { name: 'formats null as INR 0', input: null, expected: 'INR 0' },
    { name: 'formats undefined as INR 0', input: undefined, expected: 'INR 0' },
    
    // Thousands
    { name: 'formats 1000 as 1K', input: 1000, expected: 'INR 1K' },
    { name: 'formats 50000 as 50K', input: 50000, expected: 'INR 50K' },
    { name: 'formats 99000 as 99K', input: 99000, expected: 'INR 99K' },
    
    // Lakhs (100,000)
    { name: 'formats 100000 as 1 L', input: 100000, expected: 'INR 1 L' },
    { name: 'formats 500000 as 5 L', input: 500000, expected: 'INR 5 L' },
    { name: 'formats 1200000 as 12 L', input: 1200000, expected: 'INR 12 L' },
    { name: 'formats 9500000 as 95 L', input: 9500000, expected: 'INR 95 L' },
    
    // Crores (10,000,000)
    { name: 'formats 10000000 as 1 Cr', input: 10000000, expected: 'INR 1 Cr' },
    { name: 'formats 15000000 as 1.5 Cr', input: 15000000, expected: 'INR 1.5 Cr' },
    { name: 'formats 250000000 as 25 Cr', input: 250000000, expected: 'INR 25 Cr' },
    { name: 'formats 1000000000 as 100 Cr', input: 1000000000, expected: 'INR 100 Cr' },
    
    // Small amounts
    { name: 'formats 500 as INR 500', input: 500, expected: 'INR 500' },
    { name: 'formats 999 as INR 999', input: 999, expected: 'INR 999' },
  ]
};

const formatCurrencyWithOptionsTests: TestSuite = {
  name: 'formatCurrency with Options Tests',
  tests: [
    // USD override
    { name: 'formats with USD currency', input: { amount: 1200000, options: { currency: 'USD' } }, expected: 'USD 12 L' },
    
    // No symbol
    { name: 'formats without symbol', input: { amount: 500000, options: { showSymbol: false } }, expected: '5 L' },
    
    // No short form
    { name: 'formats without short form', input: { amount: 1200000, options: { useShortForm: false } }, expected: 'INR 12,00,000.00' },
    
    // Custom decimals
    { name: 'formats with custom decimals', input: { amount: 1500000, options: { decimals: 2 } }, expected: 'INR 15.00 L' },
  ]
};

const parseCurrencyTests: TestSuite = {
  name: 'parseCurrency Tests',
  tests: [
    // Empty/null inputs
    { name: 'parses empty string as 0', input: '', expected: 0 },
    { name: 'parses null as 0', input: null, expected: 0 },
    
    // Basic amounts
    { name: 'parses "1000" as 1000', input: '1000', expected: 1000 },
    { name: 'parses "INR 500" as 500', input: 'INR 500', expected: 500 },
    
    // Thousands
    { name: 'parses "50K" as 50000', input: '50K', expected: 50000 },
    { name: 'parses "INR 99K" as 99000', input: 'INR 99K', expected: 99000 },
    
    // Lakhs
    { name: 'parses "12 L" as 1200000', input: '12 L', expected: 1200000 },
    { name: 'parses "INR 5 L" as 500000', input: 'INR 5 L', expected: 500000 },
    { name: 'parses "1.5 Lakh" as 150000', input: '1.5 Lakh', expected: 150000 },
    
    // Crores
    { name: 'parses "1 Cr" as 10000000', input: '1 Cr', expected: 10000000 },
    { name: 'parses "INR 2.5 Cr" as 25000000', input: 'INR 2.5 Cr', expected: 25000000 },
    { name: 'parses "15 Crore" as 150000000', input: '15 Crore', expected: 150000000 },
    
    // USD formats for backwards compatibility
    { name: 'parses "USD 1.2M" as 1200000', input: 'USD 1.2M', expected: 1200000 },
    { name: 'parses "5M" as 5000000', input: '5M', expected: 5000000 },
    { name: 'parses "1B" as 1000000000', input: '1B', expected: 1000000000 },
  ]
};

const formatCurrencyCompactTests: TestSuite = {
  name: 'formatCurrencyCompact Tests',
  tests: [
    { name: 'formats 1200000 compactly', input: 1200000, expected: 'INR 12 L' },
    { name: 'formats 15000000 compactly', input: 15000000, expected: 'INR 2 Cr' }, // Should round to 2 Cr with 0 decimals
    { name: 'formats 50000 compactly', input: 50000, expected: 'INR 50K' },
  ]
};

const formatCurrencyDetailedTests: TestSuite = {
  name: 'formatCurrencyDetailed Tests',
  tests: [
    { name: 'formats 1200000 in detail', input: 1200000, expected: 'INR 12,00,000.00' },
    { name: 'formats 50000 in detail', input: 50000, expected: 'INR 50,000.00' },
    { name: 'formats 999 in detail', input: 999, expected: 'INR 999.00' },
  ]
};

// Run all tests
console.log('🧪 Currency Utility Tests');
console.log('========================\n');

// Basic formatCurrency tests
runTestSuite(formatCurrencyTests, (input) => formatCurrency(input));

// formatCurrency with options
runTestSuite(formatCurrencyWithOptionsTests, (input) => 
  formatCurrency(input.amount, input.options)
);

// parseCurrency tests
runTestSuite(parseCurrencyTests, (input) => parseCurrency(input));

// formatCurrencyCompact tests
runTestSuite(formatCurrencyCompactTests, (input) => formatCurrencyCompact(input));

// formatCurrencyDetailed tests
runTestSuite(formatCurrencyDetailedTests, (input) => formatCurrencyDetailed(input));

console.log('🎉 All test suites completed!');