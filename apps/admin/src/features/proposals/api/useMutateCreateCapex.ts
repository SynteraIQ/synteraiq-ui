import { CreateCapexRequest, CreateCapexResponse } from '@/types/capex/create-capex';
import { fetchClient } from '@/src/utils/api-client';
import { useMutation } from '@tanstack/react-query';

export const useMutateCreateCapex = () => {

  return useMutation<any, Error, CreateCapexRequest>({
    mutationFn: async (data: CreateCapexRequest): Promise<CreateCapexResponse> => {
      const response = await fetchClient(`/finance/capex/proposals`, {
        method: 'POST',
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to create CapEx proposal');
      }

      return response.json();
    }
  });
};