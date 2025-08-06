import { useQuery } from '@tanstack/react-query';
import { env } from '@/config/env';
import { getToken } from '../../lib/api';
import { Proposal } from '../../app/capex-proposal/types';

interface FetchProposalsParams {
  page?: number;
  pageSize?: number;
  status?: string;
  department?: string;
  search?: string;
}

interface ProposalsResponse {
  items: Proposal[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

const getMock = (): Proposal[] => {
  return [
    {
      id: '1',
      proposal_id: 'CAPEX-2024-001',
      project_name: 'Data Center Expansion',
      department: 'IT Infrastructure',
      amount: 2500000,
      description: 'Expand primary data center capacity by 50% to support growing business needs',
      aop_project_id: 'AOP-2024-101',
      project_type: 'infrastructure',
      category: 'budgeted',
      risk_level: 'medium',
      timeline_months: 18,
      start_date: '2024-03-01',
      end_date: '2025-08-31',
      approval_status: 'approved',
      approval_level: 'executive',
      business_case: 'Critical for supporting anticipated 40% growth in cloud services demand',
      expected_roi: 35.5,
      cost_details: {
        raw_text: 'Hardware: $1.5M, Construction: $800K, Labor: $200K'
      },
      attachments: [],
      created_at: '2024-01-15T10:30:00Z',
      updated_at: '2024-02-20T14:45:00Z',
      created_by: 'john.smith@company.com'
    },
    {
      id: '2',
      proposal_id: 'CAPEX-2024-002',
      project_name: 'Manufacturing Equipment Upgrade',
      department: 'Operations',
      amount: 1800000,
      description: 'Replace aging production line equipment with modern automation systems',
      aop_project_id: 'AOP-2024-102',
      project_type: 'equipment',
      category: 'budgeted',
      risk_level: 'low',
      timeline_months: 12,
      start_date: '2024-04-01',
      end_date: '2025-03-31',
      approval_status: 'pending',
      approval_level: 'director',
      business_case: 'Improve production efficiency by 25% and reduce maintenance costs',
      expected_roi: 42.0,
      cost_details: {
        raw_text: 'Equipment: $1.5M, Installation: $200K, Training: $100K'
      },
      attachments: [],
      created_at: '2024-02-01T09:15:00Z',
      updated_at: '2024-02-01T09:15:00Z',
      created_by: 'sarah.jones@company.com'
    },
    {
      id: '3',
      proposal_id: 'CAPEX-2024-003',
      project_name: 'ERP System Implementation',
      department: 'Finance',
      amount: 3200000,
      description: 'Implement new enterprise resource planning system across all divisions',
      aop_project_id: 'AOP-2024-103',
      project_type: 'software',
      category: 'unbudgeted',
      risk_level: 'high',
      timeline_months: 24,
      start_date: '2024-06-01',
      end_date: '2026-05-31',
      approval_status: 'draft',
      approval_level: 'board',
      business_case: 'Streamline operations and provide real-time financial insights',
      expected_roi: 28.5,
      cost_details: {
        raw_text: 'Licenses: $2M, Implementation: $800K, Customization: $400K'
      },
      attachments: [],
      created_at: '2024-02-10T11:30:00Z',
      updated_at: '2024-02-15T16:20:00Z',
      created_by: 'michael.chen@company.com'
    },
    {
      id: '4',
      proposal_id: 'CAPEX-2024-004',
      project_name: 'Office Building Renovation',
      department: 'Facilities',
      amount: 950000,
      description: 'Renovate headquarters building to improve energy efficiency',
      aop_project_id: 'AOP-2024-104',
      project_type: 'building',
      category: 'budgeted',
      risk_level: 'low',
      timeline_months: 9,
      start_date: '2024-05-01',
      end_date: '2025-01-31',
      approval_status: 'approved',
      approval_level: 'manager',
      business_case: 'Reduce energy costs by 30% and improve employee workspace',
      expected_roi: 22.0,
      cost_details: {
        raw_text: 'Construction: $700K, HVAC: $150K, Electrical: $100K'
      },
      attachments: [],
      created_at: '2024-01-20T08:45:00Z',
      updated_at: '2024-02-05T10:30:00Z',
      created_by: 'lisa.anderson@company.com'
    },
    {
      id: '5',
      proposal_id: 'CAPEX-2024-005',
      project_name: 'Cybersecurity Infrastructure',
      department: 'IT Security',
      amount: 1500000,
      description: 'Upgrade security infrastructure with next-gen firewall and monitoring tools',
      aop_project_id: 'AOP-2024-105',
      project_type: 'technology',
      category: 'unbudgeted',
      risk_level: 'critical',
      timeline_months: 6,
      start_date: '2024-03-15',
      end_date: '2024-09-15',
      approval_status: 'approved',
      approval_level: 'executive',
      business_case: 'Critical security upgrade to protect against emerging cyber threats',
      expected_roi: 0,
      cost_details: {
        raw_text: 'Hardware: $800K, Software: $500K, Consulting: $200K'
      },
      attachments: [],
      created_at: '2024-02-12T14:00:00Z',
      updated_at: '2024-02-18T09:30:00Z',
      created_by: 'david.wilson@company.com'
    },
    {
      id: '6',
      proposal_id: 'CAPEX-2024-006',
      project_name: 'Warehouse Automation',
      department: 'Logistics',
      amount: 2800000,
      description: 'Implement automated sorting and inventory management system',
      aop_project_id: 'AOP-2024-106',
      project_type: 'equipment',
      category: 'budgeted',
      risk_level: 'medium',
      timeline_months: 15,
      start_date: '2024-07-01',
      end_date: '2025-09-30',
      approval_status: 'pending',
      approval_level: 'director',
      business_case: 'Reduce labor costs by 40% and improve order accuracy to 99.9%',
      expected_roi: 45.0,
      cost_details: {
        raw_text: 'Robots: $2M, Software: $500K, Integration: $300K'
      },
      attachments: [],
      created_at: '2024-02-08T10:15:00Z',
      updated_at: '2024-02-08T10:15:00Z',
      created_by: 'jennifer.lee@company.com'
    },
    {
      id: '7',
      proposal_id: 'CAPEX-2024-007',
      project_name: 'Research Lab Equipment',
      department: 'R&D',
      amount: 750000,
      description: 'Purchase specialized testing equipment for new product development',
      aop_project_id: 'AOP-2024-107',
      project_type: 'equipment',
      category: 'budgeted',
      risk_level: 'low',
      timeline_months: 3,
      start_date: '2024-04-15',
      end_date: '2024-07-15',
      approval_status: 'approved',
      approval_level: 'manager',
      business_case: 'Essential for developing next-generation products',
      expected_roi: 55.0,
      cost_details: {
        raw_text: 'Testing equipment: $600K, Calibration: $100K, Training: $50K'
      },
      attachments: [],
      created_at: '2024-01-25T11:45:00Z',
      updated_at: '2024-02-02T08:30:00Z',
      created_by: 'robert.garcia@company.com'
    },
    {
      id: '8',
      proposal_id: 'CAPEX-2024-008',
      project_name: 'Fleet Vehicle Replacement',
      department: 'Transportation',
      amount: 1200000,
      description: 'Replace 40 delivery vehicles with electric vehicles',
      aop_project_id: 'AOP-2024-108',
      project_type: 'equipment',
      category: 'budgeted',
      risk_level: 'low',
      timeline_months: 6,
      start_date: '2024-05-01',
      end_date: '2024-10-31',
      approval_status: 'rejected',
      approval_level: 'director',
      business_case: 'Reduce fuel costs by 60% and meet sustainability goals',
      expected_roi: 32.0,
      cost_details: {
        raw_text: 'Vehicles: $1M, Charging stations: $150K, Installation: $50K'
      },
      attachments: [],
      created_at: '2024-01-30T13:20:00Z',
      updated_at: '2024-02-10T15:45:00Z',
      created_by: 'maria.rodriguez@company.com'
    },
    {
      id: '9',
      proposal_id: 'CAPEX-2024-009',
      project_name: 'Customer Portal Development',
      department: 'Digital Services',
      amount: 850000,
      description: 'Build new self-service customer portal with mobile app',
      aop_project_id: 'AOP-2024-109',
      project_type: 'software',
      category: 'unbudgeted',
      risk_level: 'medium',
      timeline_months: 10,
      start_date: '2024-06-01',
      end_date: '2025-03-31',
      approval_status: 'on_hold',
      approval_level: 'director',
      business_case: 'Reduce customer service calls by 35% and improve satisfaction',
      expected_roi: 38.0,
      cost_details: {
        raw_text: 'Development: $600K, Infrastructure: $150K, Testing: $100K'
      },
      attachments: [],
      created_at: '2024-02-05T09:00:00Z',
      updated_at: '2024-02-14T11:30:00Z',
      created_by: 'thomas.white@company.com'
    },
    {
      id: '10',
      proposal_id: 'CAPEX-2024-010',
      project_name: 'Solar Panel Installation',
      department: 'Facilities',
      amount: 2100000,
      description: 'Install solar panels on all company buildings for renewable energy',
      aop_project_id: 'AOP-2024-110',
      project_type: 'infrastructure',
      category: 'budgeted',
      risk_level: 'medium',
      timeline_months: 12,
      start_date: '2024-08-01',
      end_date: '2025-07-31',
      approval_status: 'pending',
      approval_level: 'executive',
      business_case: 'Achieve 50% renewable energy target and reduce electricity costs',
      expected_roi: 18.5,
      cost_details: {
        raw_text: 'Panels: $1.5M, Installation: $400K, Grid connection: $200K'
      },
      attachments: [],
      created_at: '2024-02-20T10:00:00Z',
      updated_at: '2024-02-20T10:00:00Z',
      created_by: 'amanda.brown@company.com'
    }
  ];
}

export const useFetchProposals = (params: FetchProposalsParams = {}) => {
  const { page = 1, pageSize = 10, status, department, search } = params;

  return useQuery<ProposalsResponse>({
    queryKey: ['capex-proposals', page, pageSize, status, department, search],
    queryFn: async () => {
      
      // const token = await getToken();
      
      // if (!token) {
      //   throw new Error('Authentication required');
      // }

      // const queryParams = new URLSearchParams({
      //   page: page.toString(),
      //   pageSize: pageSize.toString(),
      //   ...(status && { status }),
      //   ...(department && { department }),
      //   ...(search && { search }),
      // });

      // const response = await fetch(`${env.API_URL}/capex/proposals?${queryParams}`, {
      //   headers: {
      //     'Authorization': `Bearer ${token}`,
      //     'Content-Type': 'application/json',
      //   },
      // });

      // if (!response.ok) {
      //   throw new Error('Failed to fetch CAPEX proposals');
      // }

      // const data = await response.json();
      const data = {
        items: getMock(),
        total: 10,
        page,
        pageSize,
        totalPages: 1
      };
      return data;
    },
  });
};