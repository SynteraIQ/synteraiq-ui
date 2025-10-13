import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useFetchWorkspaces } from '@/src/features/compliance/api/use-fetch-workspaces';
import { useAccountPlaybooks } from './usePlaybooks';
import { useAuth } from '@/src/providers/AuthContext';

/**
 * Smart redirect hook for account landing page.
 * If user has only 1 workspace and playbooks are enabled, redirect to workspace landing.
 * This minimizes clicks for simple account setups.
 */
export function useSmartAccountRedirect(accountSlug: string, enabled: boolean = true) {
  const router = useRouter();
  const { user } = useAuth();
  const { data: workspacesData, isLoading: workspacesLoading } = useFetchWorkspaces({
    page: 1,
    page_size: 10 // Get a few to check count
  });
  const { playbooks, loading: playbooksLoading } = useAccountPlaybooks(user?.account_id);

  useEffect(() => {
    if (!enabled || workspacesLoading || playbooksLoading || !workspacesData?.data) {
      return;
    }

    const workspaces = workspacesData.data;

    // Only redirect if exactly 1 workspace and at least 1 playbook licensed
    if (workspaces.length === 1 && playbooks.length > 0) {
      const workspace = workspaces[0];
      // Small delay to avoid jarring redirect
      const timer = setTimeout(() => {
        router.replace(`/${accountSlug}/account/workspaces/${workspace.slug}`);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [enabled, accountSlug, workspacesData, workspacesLoading, playbooks, playbooksLoading, router]);

  // Return loading state so caller can show skeleton
  return {
    isChecking: workspacesLoading || playbooksLoading,
    shouldRedirect: workspacesData?.data?.length === 1 && playbooks.length > 0
  };
}


