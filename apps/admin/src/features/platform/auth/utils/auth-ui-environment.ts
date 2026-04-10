/**
 * Auth pages: SynteraIQ dev branding vs GMR / Budget Assistant (production) UI.
 * Matches existing checks: NODE_ENV or NEXT_PUBLIC_ENV === 'development'.
 */
export function isAuthDevEnvironment(): boolean {
  return (
    process.env.NODE_ENV === 'development' ||
    process.env.NEXT_PUBLIC_ENV === 'development'
  );
}

/** Product title shown under GMR logo in production auth flows */
export const PRODUCTION_AUTH_PRODUCT_TITLE = 'Budget Assistant';
