/**
 * SynterAIQ Design System
 * 
 * A comprehensive design system built for the SynterAIQ platform.
 * Provides consistent components, tokens, and patterns across applications.
 */


// About exporting shadcn components
// DO NOT export shadcn components directly.
// @see the shadcn README for more details.

// Export utilities
export * from './utils';

// Export hooks
export * from './hooks';

// Export components
export * from './components';

// Export configuration
export * from './src/config/playbook-colors';

// Export design tokens
export * from './tokens/playbook-tokens';
export * from './tokens/linear-tokens';
// Note: linear-styles.ts re-exports linearTableStyles from linear-tokens.ts
// Only export linear-tokens to avoid duplicate exports


