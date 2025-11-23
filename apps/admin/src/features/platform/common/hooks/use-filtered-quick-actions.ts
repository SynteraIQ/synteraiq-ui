'use client';

import { useMemo } from 'react';
import type { QuickAction } from '@/src/features/platform/chat/config/iq-quick-actions';
import { getQuickActionsForIQ } from '@/src/features/platform/chat/config/iq-quick-actions';
import { usePermissions } from '@/src/features/platform/compliance/hooks/use-permissions';

/**
 * Hook to get quick actions filtered by user permissions
 * @param iqType - The type of IQ panel ('project' | 'proposal' | 'approval' | 'aop' | 'hub' | 'workflow')
 * @param customActions - Optional additional custom actions to include
 * @returns Filtered quick actions based on user permissions
 */
export const useFilteredQuickActions = (
  iqType: 'project' | 'proposal' | 'approval' | 'aop' | 'hub' | 'workflow',
  customActions?: QuickAction[]
) => {
  const { hasPermissions } = usePermissions();

  const filteredQuickActions = useMemo(() => {
    // Get all actions for the IQ type
    const allActions = getQuickActionsForIQ(iqType, customActions);

    // Filter actions based on permissions
    return allActions.filter(action => {
      // If no permissions are required, show the action
      if (!action.requiredPermissions) {
        return true;
      }

      // Check if user has the required permissions
      return hasPermissions(action.requiredPermissions);
    });
  }, [iqType, customActions, hasPermissions]);

  return filteredQuickActions;
};