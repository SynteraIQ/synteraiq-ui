import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { toast } from 'sonner';
import { useEffectivePlaybookSlug } from './useEffectivePlaybookSlug';

export interface UpdateAOPProjectRequest {
  name?: string;
  description?: string;
  department_id?: string;
  type?: string;
  nature?: string;
  priority?: string;
  category?: string;
  budget_type?: 'budgeted' | 'unbudgeted';
  status?: string;
  location?: string;
  project_cost?: number;
  currency?: string;
  io_wbs_issued?: boolean;
  wbs_number?: string;
  covered_in_mytp?: boolean;
  years?: Array<{
    fiscal_year: number;
    planned: number;
    allocated_amount?: number;
    reserved_amount?: number;
    approved?: number;
    actuals_till_date?: number;
    estimate?: number;
    likely?: number;
  }>;
}

export interface UpdateAOPProjectResponse {
  project_id: string;
}

export const useUpdateAOPProject = () => {
  const queryClient = useQueryClient();
  const playbookSlug = useEffectivePlaybookSlug();

  return useMutation<UpdateAOPProjectResponse, Error, { projectId: string; data: UpdateAOPProjectRequest }>({
    mutationFn: async ({ projectId, data }) => {
      const url = `/playbooks/${playbookSlug}/aop/projects/${projectId}`;

      const response = await fetchClient(url, {
        method: 'PUT',
        body: JSON.stringify(data),
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        const errorMessage = errorData?.detail?.message || errorData?.message || errorData?.detail || 'Failed to update AOP project';
        throw new Error(errorMessage);
      }

      const result = await response.json();
      return result.data as UpdateAOPProjectResponse;
    },
    onSuccess: async (_, variables) => {
      await queryClient.invalidateQueries({ queryKey: ['aop-projects', playbookSlug] });
      await queryClient.invalidateQueries({ queryKey: ['projects', playbookSlug] });
      await queryClient.invalidateQueries({ queryKey: ['aop-project', variables.projectId] });
      await queryClient.invalidateQueries({ queryKey: ['aop-project-insights', playbookSlug] });
      toast.success('AOP project updated successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to update AOP project');
    },
  });
};

