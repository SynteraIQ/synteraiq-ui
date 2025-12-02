import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { usePlaybookRoute } from '@/src/features/platform/playbooks/providers/PlaybookRouteContext';
import { toast } from 'sonner';

export interface SyncBudgetFromAOPResponse {
  project_id: string;
  fiscal_year: number;
  synced_at: string;
}

export interface SyncBudgetFromAOPRequest {
  projectId: string;
  fiscalYear: number;
  reason?: string;
}

export const useSyncBudgetFromAOP = () => {
  const queryClient = useQueryClient();
  const { playbookSlug } = usePlaybookRoute();

  return useMutation<SyncBudgetFromAOPResponse, Error, SyncBudgetFromAOPRequest>({
    mutationFn: async ({ projectId, fiscalYear, reason }) => {
      if (!playbookSlug) {
        throw new Error('playbookSlug is required to sync budget');
      }

      const searchParams = new URLSearchParams();
      searchParams.set('project_id', projectId);
      searchParams.set('fiscal_year', fiscalYear.toString());
      if (reason) {
        searchParams.set('reason', reason);
      }

      const url = `/playbooks/${playbookSlug}/budget/sync-from-aop?${searchParams.toString()}`;

      const response = await fetchClient(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        const errorMessage = errorData?.detail?.message || errorData?.message || errorData?.detail || 'Failed to sync budget';
        throw new Error(errorMessage);
      }

      const result = await response.json();
      return result.data as SyncBudgetFromAOPResponse;
    },
    onSuccess: (_, variables) => {
      // Invalidate projects queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['aop-projects', playbookSlug] });
      queryClient.invalidateQueries({ queryKey: ['projects', playbookSlug] });
      queryClient.invalidateQueries({ queryKey: ['aop-project-detail', variables.projectId] });
      queryClient.invalidateQueries({ queryKey: ['project-budget', playbookSlug, variables.projectId] });
      toast.success(`Budget synced successfully for FY${variables.fiscalYear}`);
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to sync budget');
    },
  });
};

