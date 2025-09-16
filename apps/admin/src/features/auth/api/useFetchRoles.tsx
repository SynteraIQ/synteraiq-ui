import { useQuery } from '@tanstack/react-query';
import { getComplianceIQClient } from './compliance-iq-client';

export const useFetchRoles = () => {
  return useQuery({
    queryFn: () => getComplianceIQClient().roles.list(),
    queryKey: ['roles'],
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
};