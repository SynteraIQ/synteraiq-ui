import { GetCapexProposalsParams, GetCapexProposalsResponse } from '@/types/capex/get-capex';
import { fetchClient } from '@/utils/api';
import { useQuery } from '@tanstack/react-query';


const mock: GetCapexProposalsResponse = {
  proposals: [
    {
      id: '1',
      proposal_no: 'CAP-2025-001',
      name: 'Infrastructure Modernization',
      justification: 'Critical infrastructure upgrade to support business growth',
      payback_roi: '18 months ROI with 35% return',
      category: 'budgeted',
      status: 'draft',
      priority: 'high',
      department_name: 'IT Infrastructure',
      aop_project_id: 'proj-1',
      aop_project_name: 'Infrastructure Modernization - ₹50L',
      is_budgeted: true,
      budget_base: '5000000',
      base_currency: 'INR',
      original_currency: 'INR',
      total_capex: '4850000',
      total_opex: '0',
      total_cost: '4850000',
      submitted_by: 'user-001',
      submitter_name: 'Rajesh Kumar',
      submitted_at: null,
      is_approved: false,
      approved_at: null,
      attachment_count: 2,
      has_sow: true,
      has_estimate: true,
      created_at: '2025-01-15T10:30:00Z',
      updated_at: '2025-01-15T10:30:00Z',
      workflow_template_id: null,
      workflow_definition_id: null,
      workflow_instance_id: null,
    },
    {
      id: '2',
      proposal_no: 'CAP-2025-002',
      name: 'Security Equipment Upgrade',
      justification: 'Enhanced security infrastructure for compliance',
      payback_roi: '24 months ROI with 28% return',
      category: 'budgeted',
      status: 'submitted',
      priority: 'medium',
      department_name: 'Security',
      aop_project_id: 'proj-2',
      aop_project_name: 'Equipment Refresh Q2 - ₹25L',
      is_budgeted: true,
      budget_base: '2500000',
      base_currency: 'INR',
      original_currency: 'INR',
      total_capex: '2500000',
      total_opex: '0',
      total_cost: '2500000',
      submitted_by: 'user-002',
      submitter_name: 'Priya Sharma',
      submitted_at: '2025-01-10T14:45:00Z',
      is_approved: false,
      approved_at: null,
      attachment_count: 3,
      has_sow: true,
      has_estimate: true,
      created_at: '2025-01-08T09:00:00Z',
      updated_at: '2025-01-10T14:45:00Z',
      workflow_template_id: 'wf-template-001',
      workflow_definition_id: 'wf-def-001',
      workflow_instance_id: 'wf-instance-001',
    },
    {
      id: '3',
      proposal_no: 'CAP-2024-089',
      name: 'Cloud Infrastructure Migration',
      justification: 'Digital transformation initiative for scalability',
      payback_roi: '36 months ROI with 45% return',
      category: 'unbudgeted',
      status: 'approved',
      priority: 'high',
      department_name: 'IT Infrastructure',
      aop_project_id: null,
      aop_project_name: null,
      is_budgeted: false,
      budget_base: '12000000',
      base_currency: 'INR',
      original_currency: 'INR',
      total_capex: '12000000',
      total_opex: '0',
      total_cost: '12000000',
      submitted_by: 'user-003',
      submitter_name: 'Amit Singh',
      submitted_at: '2024-12-20T11:00:00Z',
      is_approved: true,
      approved_at: '2024-12-28T16:30:00Z',
      attachment_count: 5,
      has_sow: true,
      has_estimate: true,
      created_at: '2024-12-15T08:00:00Z',
      updated_at: '2024-12-28T16:30:00Z',
      workflow_template_id: 'wf-template-001',
      workflow_definition_id: 'wf-def-001',
      workflow_instance_id: 'wf-instance-002',
      cost_breakdown: {
        'hardware': { 'servers': 6000000, 'storage': 2000000 },
        'software': { 'licenses': 3000000 },
        'services': { 'implementation': 1000000 }
      }
    },
  ],
  total: 3,
  page: 1,
  page_size: 10,
  total_pages: 1,
  base_currency: 'INR',
};

export const useFetchCapexProposals = (params: GetCapexProposalsParams = {}) => {
  const { page = 1, pageSize = 10, status, search } = params;

  return useQuery<GetCapexProposalsResponse>({
    queryKey: ['capex-proposals', page, pageSize, status, search],
    queryFn: async () => {

      // const queryParams = new URLSearchParams({
      //   page: page.toString(),
      //   pageSize: pageSize.toString(),
      //   ...(status && { status }),
      //   ...(search && { search }),
      // });

      // const response = await fetchClient(`/finance/capex/proposals?${queryParams}`);

      // if (!response.ok) {
      //   throw new Error('Failed to fetch CAPEX proposals');
      // }

      // const data = await response.json();

      return mock;
    },
  });
};