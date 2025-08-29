import { fetchClient } from '@/src/utils/api-client';
import { useQuery } from '@tanstack/react-query';
import { env } from '@/config/env';
import { mockApprovals } from '../model/mocks';
import { Approval } from '@/src/types/api/approvals';


export const useFetchApprovals = () => {
  return useQuery<Approval[]>({
    queryKey: ['approvals'],
    queryFn: async () => {

      if (env.MOCK_API_RESPONSE) {
        return mockApprovals;
      }

      const response = await fetchClient(`/finance/capex/approvals`, {
        timeout: 20000
      });


      if (!response.ok) {
        throw new Error('Failed to fetch approvals');

      }

      const data = await response.json();
      return data || [];
    },
  });
};