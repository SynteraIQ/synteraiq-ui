import { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { getPlaybookLandingRoute } from '@/src/config/playbookNavigation';
import { useAuth } from '@/src/providers/AuthContext';
import { usePermissions } from '@/src/features/compliance/hooks/use-permissions';
import { PERMISSIONS } from '@synteraiq/compliance-iq';

/**
 * Hook for smart playbook navigation
 * 
 * Navigates to the appropriate landing page based on:
 * - User permissions
 * - Playbook configuration
 * - Workspace context
 */
export function usePlaybookSmartLanding() {
  const router = useRouter();
  const { user } = useAuth();
  const { hasPermissions } = usePermissions();

  const navigateToPlaybook = useCallback((
    playbookSlug: string,
    workspaceSlug?: string,
    accountSlug?: string
  ) => {
    // Check if user is admin (has all permissions)
    const isAdmin = hasPermissions(PERMISSIONS.ACCOUNT.ADMIN);
    
    // Get the smart landing route for this playbook
    const landingRoute = getPlaybookLandingRoute(
      playbookSlug,
      [], // TODO: Pass actual user permissions
      isAdmin
    );
    
    if (!landingRoute) {
      console.error(`No landing route configured for playbook: ${playbookSlug}`);
      return;
    }
    
    // Build full path
    const fullPath = workspaceSlug && accountSlug
      ? `/${accountSlug}/account/workspaces/${workspaceSlug}${landingRoute}`
      : `/${accountSlug || 'synteraiq'}${landingRoute}`;
    
    router.push(fullPath);
  }, [router, hasPermissions]);

  return {
    navigateToPlaybook
  };
}

