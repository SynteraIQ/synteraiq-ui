import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { usePlaybookRoute } from '@/src/features/platform/playbooks/providers/PlaybookRouteContext';
import { toast } from 'sonner';
import type { AopProject } from '../model/types';

export interface CreateAOPProjectRequest {
  name: string;
  description?: string;
  department_id: string;
  type?: string;
  nature?: string;
  priority?: string;
  category?: string;
  location?: string;
  budget_type?: 'budgeted' | 'unbudgeted';
  status?: string;
  project_no?: string;
  project_cost?: number;
  currency?: string;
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
  }>;
}

export interface CreateAOPProjectResponse {
  project_id: string;
  project_no: string;
}

export const useCreateAOPProject = () => {
  const queryClient = useQueryClient();
  const { playbookSlug } = usePlaybookRoute();

  return useMutation<CreateAOPProjectResponse, Error, CreateAOPProjectRequest>({
    mutationFn: async (data) => {
      if (!playbookSlug) {
        throw new Error('playbookSlug is required to create an AOP project');
      }

      const url = `/playbooks/${playbookSlug}/aop/projects`;

      const response = await fetchClient(url, {
        method: 'POST',
        body: JSON.stringify(data),
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        const errorMessage = errorData?.detail?.message || errorData?.message || errorData?.detail || 'Failed to create AOP project';
        throw new Error(errorMessage);
      }

      const result = await response.json();
      return result.data as CreateAOPProjectResponse;
    },
    onSuccess: () => {
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ['aop-projects', playbookSlug] });
      queryClient.invalidateQueries({ queryKey: ['projects', playbookSlug] });
      queryClient.invalidateQueries({ queryKey: ['aop-upload-history'] });
      toast.success('AOP project created successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to create AOP project');
    },
  });
};

