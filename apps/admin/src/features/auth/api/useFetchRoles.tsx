import { GetRolesResponse, RoleQueryParams } from '@synteraiq/compliance-iq';
import { useQuery } from '@tanstack/react-query';
import { getComplianceIQClient } from './compliance-iq-client';

export const useFetchRoles = (params?: RoleQueryParams) => {
  return useQuery<GetRolesResponse, Error>({
    queryFn: () => getComplianceIQClient().roles.list(params),
    queryKey: ['roles', params],
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
};