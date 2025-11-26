import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { usePlaybookRoute } from '@/src/features/platform/playbooks/providers/PlaybookRouteContext';
import { toast } from 'sonner';
import type { AopProject } from '../model/types';

export interface UpdateAOPProjectRequest {
  name?: string;
  description?: string;
  department_id?: string;
  type?: string;
  nature?: string;
  priority?: string;
  category?: string;
  status?: string;
  project_cost?: number;
  balance_project_value?: number;
  io_wbs_issued?: boolean;
  wbs_number?: string;
  covered_in_mytp?: boolean;
  years?: Array<{
    fiscal_year: number;
    planned: number;
    approved?: number;
    actuals_till_date?: number;
    estimate?: number;
    likely?: number;
    currency?: string;
  }>;
}

export interface UpdateAOPProjectResponse {
  project_id: string;
}

export const useUpdateAOPProject = () => {
  const queryClient = useQueryClient();
  const { playbookSlug } = usePlaybookRoute();

  return useMutation<UpdateAOPProjectResponse, Error, { projectId: string; data: UpdateAOPProjectRequest }>({
    mutationFn: async ({ projectId, data }) => {
      if (!playbookSlug) {
        throw new Error('playbookSlug is required to update an AOP project');
      }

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
    onSuccess: (_, variables) => {
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ['aop-projects', playbookSlug] });
      queryClient.invalidateQueries({ queryKey: ['projects', playbookSlug] });
      queryClient.invalidateQueries({ queryKey: ['aop-project-detail', variables.projectId] });
      toast.success('AOP project updated successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to update AOP project');
    },
  });
};

