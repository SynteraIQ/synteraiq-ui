import { fetchClient } from '@/src/utils/api-client';
import { useQuery } from '@tanstack/react-query';
import { Approval } from '../../../../app/approvals/types';
import { env } from '@/config/env';
import { mockApprovals } from '../model/mocks';


export const useFetchApprovals = () => {
  return useQuery<Approval[]>({
    queryKey: ['approvals'],
    queryFn: async () => {

      if (env.MOCK_API_RESPONSE) {
        return mockApprovals;
      }

      const response = await fetchClient(`/finance/capex/approvals`);


      if (!response.ok) {
        throw new Error('Failed to fetch approvals');

      }

      const data = await response.json();
      return data || [];
    },
  });
};