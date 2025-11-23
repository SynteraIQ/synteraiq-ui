import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { usePlaybookWorkspaces } from '@/src/features/platform/playbooks/hooks/usePlaybookWorkspaces';
import type { Playbook } from '@/src/features/platform/playbooks/model/playbook';

interface Workspace {
  id: string;
  name: string;
  slug: string;
  description?: string;
}

interface UseSmartRoutingReturn {
  selectedPlaybook: Playbook | null;
  showWorkspaceSelector: boolean;
  showEnablePrompt: boolean;
  enabledWorkspaces: Workspace[];
  workspacesLoading: boolean;
  workspacesError: Error | null;
  handlePlaybookClick: (playbook: Playbook, href: string) => void;
  handleWorkspaceSelected: (workspace: { slug: string }) => void;
  handleClose: () => void;
}

/**
 * Hook to handle smart navigation for playbooks
 * - Single workspace: navigate directly
 * - Multiple workspaces: show selector dialog
 * - Zero workspaces: do nothing
 */
export function useSmartRouting(slug: string, isAccountLevel: boolean): UseSmartRoutingReturn {
  const router = useRouter();
  const [selectedPlaybook, setSelectedPlaybook] = useState<Playbook | null>(null);
  const [showWorkspaceSelector, setShowWorkspaceSelector] = useState(false);
  const [showEnablePrompt, setShowEnablePrompt] = useState(false);

  // Fetch workspaces where selected playbook is enabled
  const { workspaces: enabledWorkspaces, loading: workspacesLoading, error: workspacesError } = usePlaybookWorkspaces(
    selectedPlaybook?.id
  );

  /**
   * Handle playbook click - triggers smart navigation at account level
   */
  const handlePlaybookClick = useCallback(
    (playbook: Playbook, href: string) => {
      if (isAccountLevel) {
        // For now, just navigate directly to the account-level playbook page
        // This allows accessing AI Insights and other account-level features
        // TODO: Re-enable workspace selector if needed for specific playbooks
        router.push(href);
        // setSelectedPlaybook(playbook); // Disabled for direct navigation
      } else {
        // At workspace level: direct navigation
        router.push(href);
      }
    },
    [isAccountLevel, router]
  );

  /**
   * Handle workspace selection from dialog
   */
  const handleWorkspaceSelected = useCallback(
    (workspace: { slug: string }) => {
      if (selectedPlaybook) {
        const route = selectedPlaybook.route_base || selectedPlaybook.slug;
        router.push(`/${slug}/workspaces/${workspace.slug}/${route}`);
        setShowWorkspaceSelector(false);
        setSelectedPlaybook(null);
      }
    },
    [selectedPlaybook, slug, router]
  );

  /**
   * Handle workspace selector close
   */
  const handleClose = useCallback(() => {
    setShowWorkspaceSelector(false);
    setShowEnablePrompt(false);
    setSelectedPlaybook(null);
  }, []);

  /**
   * Smart navigation logic:
   * - 1 workspace: auto-navigate
   * - Multiple workspaces: show selector
   * - 0 workspaces: show enable prompt
   */
  useEffect(() => {
    if (selectedPlaybook && enabledWorkspaces && !workspacesLoading) {
      if (enabledWorkspaces.length === 1) {
        // Only 1 workspace - navigate directly
        const route = selectedPlaybook.route_base || selectedPlaybook.slug;
        router.push(`/${slug}/workspaces/${enabledWorkspaces[0].slug}/${route}`);
        setSelectedPlaybook(null);
      } else if (enabledWorkspaces.length > 1) {
        // Multiple workspaces - show selector dialog
        setShowWorkspaceSelector(true);
      } else {
        // 0 workspaces - show enable prompt
        setShowEnablePrompt(true);
      }
    }
  }, [selectedPlaybook, enabledWorkspaces, workspacesLoading, slug, router]);

  return {
    selectedPlaybook,
    showWorkspaceSelector,
    showEnablePrompt,
    enabledWorkspaces,
    workspacesLoading,
    workspacesError,
    handlePlaybookClick,
    handleWorkspaceSelected,
    handleClose,
  };
}

