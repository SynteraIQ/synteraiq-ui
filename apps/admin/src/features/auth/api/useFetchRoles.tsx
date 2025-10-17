import { GetRolesResponse, RoleQueryParams } from '@synteraiq/compliance-iq';
import { useQuery } from '@tanstack/react-query';
import { getComplianceIQClient } from './compliance-iq-client';

export const useFetchRoles = (params?: RoleQueryParams) => {
  // Set default page_size to 15 if not provided
  const queryParams = {
    page_size: 15,
    ...params
  };

  return useQuery<GetRolesResponse, Error>({
    queryFn: () => getComplianceIQClient().roles.list(queryParams),
    queryKey: ['roles', queryParams],
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
};