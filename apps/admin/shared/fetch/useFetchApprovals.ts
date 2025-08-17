import { fetchClient } from '@/utils/api';
import { useQuery } from '@tanstack/react-query';
import { Approval } from '../../app/approvals/types';

export const useFetchApprovals = () => {
  return useQuery<Approval[]>({
    queryKey: ['approvals'],
    queryFn: async () => {

      const response = await fetchClient(`/finance/capex/approvals`);


      if (!response.ok) {
        throw new Error('Failed to fetch approvals');

      }

      const data = await response.json();
      return data || [];
    },
  });
};