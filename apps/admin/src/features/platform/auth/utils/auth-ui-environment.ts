/**
 * Auth pages: dev-only features (e.g. signup link) vs production.
 * GMR logo + product title shown on sign-in / sign-up (no SynteraIQ footer line).
 */
export function isAuthDevEnvironment(): boolean {
  return (
    process.env.NODE_ENV === 'development' ||
    process.env.NEXT_PUBLIC_ENV === 'development'
  );
}

/** Product line under the GMR logo on auth screens */
export const AUTH_PRODUCT_TITLE = 'Budget Assistant';
