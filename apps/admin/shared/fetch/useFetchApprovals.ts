import { useQuery } from '@tanstack/react-query';
import { env } from '@/config/env';
import { getToken } from '../../lib/api';
import { Approval } from '../../app/approvals/types';

export const useFetchApprovals = () => {
  return useQuery<Approval[]>({
    queryKey: ['approvals'],
    queryFn: async () => {
      const token = await getToken();
      
      if (!token) {
        throw new Error('Authentication required');
      }

      const response = await fetch(`${env.API_URL}/mock/approvals/requests`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch approvals');
      }

      const data = await response.json();
      return data || [];
    },
  });
};