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
  // Navigation feature flags
  showWorkspaces: boolean;
  showWorkflows: boolean;
  showRuns: boolean;
  showApprovals: boolean;
  /** Insights (account-level) - hidden when not fully implemented */
  showInsights: boolean;
  /** Integrations nav - hidden until fully implemented */
  showIntegrations: boolean;
  /** Help/Documentation nav - hidden until fully implemented */
  showHelp: boolean;
  /** Workspace switcher in TopBar - hidden by default */
  showWorkspaceSwitcher: boolean;
  /** KnowledgeIQ assistant in playbook nav - hidden by default; set NEXT_PUBLIC_SHOW_KNOWLEDGE_ASSISTANT=true */
  showKnowledgeAssistant: boolean;
}

/**
 * Get feature flags based on environment
 * Can be controlled via:
 * - Environment variables (NEXT_PUBLIC_LANDING_MODE, NEXT_PUBLIC_SHOW_*)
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

  // Helper to parse boolean env vars (supports 'true', '1', 'yes')
  const parseBoolEnv = (value: string | undefined): boolean => {
    if (!value) return false;
    return ['true', '1', 'yes'].includes(value.toLowerCase());
  };

  return {
    landingPageMode: mode,
    showGoogleHero: mode === 'demo',
    showAllProducts: mode === 'demo',
    showComingSoonBadges: mode === 'demo',
    showDemoData: mode === 'demo',
    // Navigation feature flags - controlled by environment variables
    showWorkspaces: parseBoolEnv(process.env.NEXT_PUBLIC_SHOW_WORKSPACES),
    showWorkflows: parseBoolEnv(process.env.NEXT_PUBLIC_SHOW_WORKFLOWS),
    showRuns: parseBoolEnv(process.env.NEXT_PUBLIC_SHOW_RUNS),
    showApprovals: parseBoolEnv(process.env.NEXT_PUBLIC_SHOW_APPROVALS),
    // Insights: hidden by default; set NEXT_PUBLIC_SHOW_INSIGHTS=true to show
    showInsights: parseBoolEnv(process.env.NEXT_PUBLIC_SHOW_INSIGHTS),
    // Integrations & Help: hidden by default; set NEXT_PUBLIC_SHOW_* to show
    showIntegrations: parseBoolEnv(process.env.NEXT_PUBLIC_SHOW_INTEGRATIONS),
    showHelp: parseBoolEnv(process.env.NEXT_PUBLIC_SHOW_HELP),
    // Workspace switcher in TopBar: shown by default (Account visible; dropdown on click). Set NEXT_PUBLIC_HIDE_WORKSPACE_SWITCHER=true to hide.
    showWorkspaceSwitcher: !parseBoolEnv(process.env.NEXT_PUBLIC_HIDE_WORKSPACE_SWITCHER),
    showKnowledgeAssistant: parseBoolEnv(process.env.NEXT_PUBLIC_SHOW_KNOWLEDGE_ASSISTANT),
  };
}

/**
 * Hook to use feature flags in components
 */
export function useFeatureFlags(): FeatureFlags {
  // In a real app, this might fetch from an API or use React Context
  return getFeatureFlags();
}