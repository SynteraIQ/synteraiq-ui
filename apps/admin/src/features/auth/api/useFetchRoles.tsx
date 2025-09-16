import { GetRolesResponse } from '@synteraiq/compliance-iq';
import { useQuery } from '@tanstack/react-query';
import { getComplianceIQClient } from './compliance-iq-client';

export const useFetchRoles = () => {
  return useQuery<GetRolesResponse, Error>({
    queryFn: async () => {
      try {
        console.log('=== FETCHING ROLES FROM API ===');
        const client = getComplianceIQClient();
        console.log('Client created, calling roles.list()...');
        const response = await client.roles.list();
        console.log('Roles API response:', response);
        return response;
      } catch (error) {
        console.error('Error fetching roles:', error);
        throw error;
      }
    },
    queryKey: ['roles'],
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
    retry: 1, // Retry once on failure
    enabled: true, // Always enabled
  });
};