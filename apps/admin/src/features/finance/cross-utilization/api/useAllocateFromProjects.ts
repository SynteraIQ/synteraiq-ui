import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';

interface ProjectAllocation {
  aop_project_id: string;
  allocated_amount: number;
}

interface AllocateFromProjectsRequest {
  requestId: string;
  allocations: ProjectAllocation[];
}

interface AllocateFromProjectsResponse {
  request_id: string;
  total_allocated: number;
  requested_amount: number;
  allocations_count: number;
  should_auto_complete_spg: boolean;
  shortfall: number;
}

/**
 * Hook for HOD to allocate budgets from AOP projects to cross-util request.
 * 
 * Used during approval action - HOD selects projects and amounts.
 * Backend creates CrossUtilizationAllocation records.
 * 
 * If total >= requested: should_auto_complete_spg = true
 */
export const useAllocateFromProjects = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ requestId, allocations }: AllocateFromProjectsRequest) => {
      const response = await fetchClient(
        `/finance/cross-utilization/${requestId}/allocate-from-projects`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(allocations),
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to allocate budgets');
      }

      const data = await response.json();
      return data.data as AllocateFromProjectsResponse;
    },
    onSuccess: (data, variables) => {
      // Invalidate cross-util request to refresh allocations
      queryClient.invalidateQueries({ queryKey: ['cross-util-request', variables.requestId] });
      queryClient.invalidateQueries({ queryKey: ['cross-util-requests'] });
    },
  });
};

