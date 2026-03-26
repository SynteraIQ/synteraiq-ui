import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { toast } from 'sonner';
import { useEffectivePlaybookSlug } from './useEffectivePlaybookSlug';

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
  const playbookSlug = useEffectivePlaybookSlug();

  return useMutation<AddProjectYearResponse, Error, { projectId: string; data: AddProjectYearRequest }>({
    mutationFn: async ({ projectId, data }) => {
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
    onSuccess: async (_, variables) => {
      await queryClient.invalidateQueries({ queryKey: ['aop-projects', playbookSlug] });
      await queryClient.invalidateQueries({ queryKey: ['projects', playbookSlug] });
      await queryClient.invalidateQueries({ queryKey: ['aop-project', variables.projectId] });
      await queryClient.invalidateQueries({ queryKey: ['aop-project-insights', playbookSlug] });
      toast.success('Project year added successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to add project year');
    },
  });
};

