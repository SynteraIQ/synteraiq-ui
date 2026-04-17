import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import type { Playbook } from '@/src/features/platform/playbooks/model/playbook';

interface UseSmartRoutingReturn {
  selectedPlaybook: Playbook | null;
  showWorkspaceSelector: boolean;
  showEnablePrompt: boolean;
  enabledWorkspaces: { id: string; slug: string; name: string }[];
  workspacesLoading: boolean;
  workspacesError: Error | null;
  handlePlaybookClick: (playbook: Playbook, href: string) => void;
  handleWorkspaceSelected: (workspace: { slug: string }) => void;
  handleClose: () => void;
}

/**
 * Playbook navigation — account-level only (handover; no workspace selector).
 */
export function useSmartRouting(_slug: string, _isAccountLevel: boolean): UseSmartRoutingReturn {
  const router = useRouter();
  const [selectedPlaybook, setSelectedPlaybook] = useState<Playbook | null>(null);
  const [showWorkspaceSelector] = useState(false);
  const [showEnablePrompt, setShowEnablePrompt] = useState(false);

  const handlePlaybookClick = useCallback(
    (_playbook: Playbook, href: string) => {
      router.push(href);
    },
    [router]
  );

  const handleWorkspaceSelected = useCallback((_workspace: { slug: string }) => {
    setSelectedPlaybook(null);
  }, []);

  const handleClose = useCallback(() => {
    setShowEnablePrompt(false);
    setSelectedPlaybook(null);
  }, []);

  return {
    selectedPlaybook,
    showWorkspaceSelector,
    showEnablePrompt,
    enabledWorkspaces: [],
    workspacesLoading: false,
    workspacesError: null,
    handlePlaybookClick,
    handleWorkspaceSelected,
    handleClose,
  };
}
