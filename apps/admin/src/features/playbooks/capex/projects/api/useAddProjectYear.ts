import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { usePlaybookRoute } from '@/src/features/platform/playbooks/providers/PlaybookRouteContext';
import { toast } from 'sonner';

export interface AddProjectYearRequest {
  fiscal_year: number;
  planned: number;
  approved?: number;
  actuals_till_date?: number;
  estimate?: number;
  likely?: number;
  currency?: string;
}

export interface AddProjectYearResponse {
  year_id: string;
}

export const useAddProjectYear = () => {
  const queryClient = useQueryClient();
  const { playbookSlug } = usePlaybookRoute();

  return useMutation<AddProjectYearResponse, Error, { projectId: string; data: AddProjectYearRequest }>({
    mutationFn: async ({ projectId, data }) => {
      if (!playbookSlug) {
        throw new Error('playbookSlug is required to add a project year');
      }

      const url = `/playbooks/${playbookSlug}/aop/projects/${projectId}/years`;

      const response = await fetchClient(url, {
        method: 'POST',
        body: JSON.stringify(data),
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        const errorMessage = errorData?.detail?.message || errorData?.message || errorData?.detail || 'Failed to add project year';
        throw new Error(errorMessage);
      }

      const result = await response.json();
      return result.data as AddProjectYearResponse;
    },
    onSuccess: (_, variables) => {
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ['aop-projects', playbookSlug] });
      queryClient.invalidateQueries({ queryKey: ['projects', playbookSlug] });
      queryClient.invalidateQueries({ queryKey: ['aop-project-detail', variables.projectId] });
      toast.success('Project year added successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to add project year');
    },
  });
};

