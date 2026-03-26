import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { toast } from 'sonner';
import { useEffectivePlaybookSlug } from './useEffectivePlaybookSlug';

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
  const playbookSlug = useEffectivePlaybookSlug();

  return useMutation<SyncBudgetFromAOPResponse, Error, SyncBudgetFromAOPRequest>({
    mutationFn: async ({ projectId, fiscalYear, reason }) => {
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
    onSuccess: async (_, variables) => {
      await queryClient.invalidateQueries({ queryKey: ['aop-projects', playbookSlug] });
      await queryClient.invalidateQueries({ queryKey: ['projects', playbookSlug] });
      await queryClient.invalidateQueries({ queryKey: ['aop-project', variables.projectId] });
      await queryClient.invalidateQueries({ queryKey: ['project-budget', playbookSlug, variables.projectId] });
      await queryClient.invalidateQueries({ queryKey: ['aop-project-insights', playbookSlug] });
      toast.success(`Budget synced successfully for FY${variables.fiscalYear}`);
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to sync budget');
    },
  });
};

