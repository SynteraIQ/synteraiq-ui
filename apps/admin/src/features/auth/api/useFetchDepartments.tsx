import { GetDepartmentsResponse } from '@synteraiq/compliance-iq';
import { useQuery } from '@tanstack/react-query';
import { getComplianceIQClient } from './compliance-iq-client';

export const useFetchDepartments = () => {
  return useQuery<GetDepartmentsResponse, Error>({
    queryFn: () => getComplianceIQClient().departments.getDepartments(),
    queryKey: ['departments'],
  });
};