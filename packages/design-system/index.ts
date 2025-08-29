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

// Export components
export * from './components';

// Export providers
export { CompactModeProvider, useCompactMode } from './providers/CompactModeProvider';

// Export hooks
export { useCompactClasses } from './hooks/useCompactMode';



