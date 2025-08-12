import { GetSingleCapexProposalParams, GetSingleCapexProposalResponse } from '@/types/capex/get-capex';
import { fetchClient } from '@/utils/api';
import { useQuery } from '@tanstack/react-query';

const mockData: GetSingleCapexProposalResponse = {
  id: '1',
  proposal_no: '12345',
  name: 'Test Proposal',
  category: 'budgeted',
  status: 'approved',
  priority: 'high',
  department_name: 'IT',
  aop_project_id: '1',
  aop_project_name: 'Test Project',
  is_budgeted: true,
  budget_base: '10000',
  base_currency: 'INR',
  original_currency: 'INR',
  total_capex: '10000',
  total_opex: '5000',
  total_cost: '15000',
  submitted_by: '1',
  submitter_name: 'John Doe',
  submitted_at: '2022-01-01T00:00:00.000Z',
  is_approved: true,
  approved_at: '2022-01-01T00:00:00.000Z',
  attachment_count: 2,
  has_sow: true,
  has_estimate: true,
  created_at: '2022-01-01T00:00:00.000Z',
  updated_at: '2022-01-01T00:00:00.000Z',
  workflow_template_id: '1',
  workflow_definition_id: '1',
  workflow_instance_id: '1',
  justification: 'Test justification',
  payback_roi: '10% per year',
}
export const useFetchSingleCapexProposal = (params: GetSingleCapexProposalParams & { enabled?: boolean }) => {
  const { id, enabled = true } = params;

  return useQuery<GetSingleCapexProposalResponse>({
    queryKey: ['capex-proposal', id],
    enabled: enabled && !!id,
    queryFn: async () => {
      const response = await fetchClient(`/finance/capex/proposals/${id}`);

      return mockData
      if (!response.ok) {
        throw new Error('Failed to fetch CAPEX proposal');
      }

      const data = await response.json();
    
      return data;
    },
  });
};