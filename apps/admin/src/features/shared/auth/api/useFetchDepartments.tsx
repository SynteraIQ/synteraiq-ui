import { GetDepartmentsResponse, DepartmentQueryParams } from '@synteraiq/compliance-iq';
import { useQuery } from '@tanstack/react-query';
import { getComplianceIQClient } from './compliance-iq-client';

export const useFetchDepartments = (params?: DepartmentQueryParams) => {
  return useQuery<GetDepartmentsResponse, Error>({
    queryFn: () => getComplianceIQClient().departments.getDepartments(params),
    queryKey: ['departments', params],
  });
};