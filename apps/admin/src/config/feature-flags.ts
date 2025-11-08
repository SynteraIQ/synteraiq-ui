/**
 * Feature Flag Configuration
 *
 * Controls which features are enabled in different environments
 */

export type LandingPageMode = 'production' | 'demo';

interface FeatureFlags {
  landingPageMode: LandingPageMode;
  showGoogleHero: boolean;
  showAllProducts: boolean;
  showComingSoonBadges: boolean;
  showDemoData: boolean;
}

/**
 * Get feature flags based on environment
 * Can be controlled via:
 * - Environment variables (NEXT_PUBLIC_LANDING_MODE)
 * - URL parameters (?mode=demo)
 * - User roles/permissions
 */
export function getFeatureFlags(): FeatureFlags {
  // Check environment variable first
  const envMode = process.env.NEXT_PUBLIC_LANDING_MODE as LandingPageMode;

  // Default to production mode unless explicitly set to demo
  const isDemoMode = envMode === 'demo' ||
                     (typeof window !== 'undefined' && window.location.hostname.includes('demo'));

  // Note: URL parameter check is handled separately in the component for explicit control
  const mode: LandingPageMode = isDemoMode ? 'demo' : 'production';

  return {
    landingPageMode: mode,
    showGoogleHero: mode === 'demo',
    showAllProducts: mode === 'demo',
    showComingSoonBadges: mode === 'demo',
    showDemoData: mode === 'demo'
  };
}

/**
 * Hook to use feature flags in components
 */
export function useFeatureFlags(): FeatureFlags {
  // In a real app, this might fetch from an API or use React Context
  return getFeatureFlags();
}