
import { fetchClient } from '@/src/utils/api-client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { env } from '@/config/env';

export interface CreateCapexProposalItem {
  name: string;
  description: string;
  justification: string;
  payback_roi?: string;
  proposal_no?: string;  // Changed from proposal_number to match backend
  category: string;
  aop_project_id?: string; // UUID format
  budget_requested: number;
  cost_breakdown?: string;  // Will be parsed as JSON if needed
  status?: string;
}

export interface CreateCapexResponse extends CreateCapexProposalItem {
  success: boolean;
}

export interface CreateCapexRequest extends CreateCapexProposalItem {

}

const mockResponse: CreateCapexResponse = {
  name: '1',
  description: '1',
  justification: '1',
  category: 'unbudgeted',
  budget_requested: 1,
  success: true,
}

export const useMutateCreateCapex = () => {

  const queryClient = useQueryClient();

  return useMutation<any, Error, CreateCapexProposalItem>({
    mutationFn: async (data: CreateCapexProposalItem): Promise<CreateCapexResponse> => {
      if (env.MOCK_API_RESPONSE) {
        return mockResponse
      }

      const response = await fetchClient(`/finance/capex/proposals`, {
        method: 'POST',
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to create CapEx proposal');
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['capex-proposals'],
      });
    }
  });
};