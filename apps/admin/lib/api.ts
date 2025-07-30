// API Configuration
import { env } from '@/config/env';

const API_BASE_URL = env.API_URL;

// Helper function to get auth token
export const getToken = async (): Promise<string> => {
  if (typeof window !== 'undefined') {
    const storedToken = localStorage.getItem('auth_token');
    if (storedToken) {
      return storedToken;
    }

    // If no token exists, fetch a fresh one
    try {
      const response = await fetch(`${API_BASE_URL}/auth/test-token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: 'test@example.com' }),
      });

      if (response.ok) {
        const data = await response.json();
        const token = data.token;
        localStorage.setItem('auth_token', token);
        return token;
      }
    } catch (error) {
      console.error('Failed to get auth token:', error);
    }
  }
  return '';
};

// AOP Management API
export interface AOPProject {
  id: string;
  project_name: string;
  department: string;
  budget_amount: number;
  project_type?: string;
  description?: string;
  fiscal_year?: number;
  priority?: string;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface AOPFinancialData {
  id: string;
  aop_project_id: string;
  fiscal_year: number;
  project_cost_inr_lacs?: number;
  spent_till_fy24?: number;
  prev_approved_bplan_total_fy25_29?: number;
  fy25_actuals_till_nov?: number;
  fy25_estimated_dec_to_mar?: number;
  fy25_actual_likely?: number;
  balance_project_value?: number;
  previously_approved_value_fy25?: number;
  value_fy26?: number;
  value_fy27?: number;
  value_fy28?: number;
  value_fy29?: number;
  value_fy30?: number;
  total_current_bplan_fy26_30?: number;
  balance?: number;
  created_at?: string;
  updated_at?: string;
}

export interface ComprehensiveAOPProject {
  // Static metadata
  project_no?: string;
  dept: string;
  project_name: string;
  project_description?: string;
  project_type?: string;
  nature_of_project?: string;
  priority?: string;
  io_wbs_issued?: boolean;
  wbs_number?: string;
  covered_in_mytp?: boolean;
  project_background?: string;
  project_category?: string;
  project_status?: string;

  // Financial data
  project_cost_inr_lacs?: number;
  spent_till_fy24?: number;
  prev_approved_bplan_total_fy25_29?: number;
  fy25_actuals_till_nov?: number;
  fy25_estimated_dec_to_mar?: number;
  fy25_actual_likely?: number;
  balance_project_value?: number;
  previously_approved_value_fy25?: number;
  value_fy26?: number;
  value_fy27?: number;
  value_fy28?: number;
  value_fy29?: number;
  value_fy30?: number;
  total_current_bplan_fy26_30?: number;
  balance?: number;
}

export interface AOPStats {
  total_projects: number;
  active_projects: number;
  total_budget: number;
  department_stats: Array<{
    department: string;
    project_count: number;
    total_budget: number;
  }>;
}

export interface AOPFinancialSummary {
  fiscal_year: number;
  department_filter?: string;
  summary: Array<{
    department: string;
    project_count: number;
    total_cost: number;
    fy26_budget: number;
    fy27_budget: number;
    fy28_budget: number;
    fy29_budget: number;
    fy30_budget: number;
    total_bplan_fy26_30: number;
  }>;
  total_projects: number;
  total_cost: number;
  total_bplan_fy26_30: number;
}

export interface AOPProjectsResponse {
  success: boolean;
  projects: AOPProject[];
  total_count: number;
}

export interface AOPStatsResponse {
  success: boolean;
  stats: AOPStats;
}

export interface AOPDepartmentsResponse {
  success: boolean;
  departments: string[];
}

export interface AOPUploadResponse {
  success: boolean;
  message: string;
  uploaded_count: number;
  failed_count: number;
  errors?: string[];
}

export interface AOPFinancialSummaryResponse {
  success: boolean;
  fiscal_year: number;
  department_filter?: string;
  summary: AOPFinancialSummary;
}

// AOP API functions
export const aopApi = {
  // Get AOP projects with filters
  getProjects: async (params?: {
    department?: string;
    fiscal_year?: number;
    is_active?: boolean;
  }): Promise<AOPProjectsResponse> => {
    const searchParams = new URLSearchParams();
    if (params?.department) searchParams.append('department', params.department);
    if (params?.fiscal_year) searchParams.append('fiscal_year', params.fiscal_year.toString());
    if (params?.is_active !== undefined) searchParams.append('is_active', params.is_active.toString());

    const response = await fetch(`${API_BASE_URL}/capex/aop/projects?${searchParams}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${await getToken()}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch AOP projects: ${response.statusText}`);
    }

    return response.json();
  },

  // Get AOP statistics
  getStats: async (): Promise<AOPStatsResponse> => {
    const response = await fetch(`${API_BASE_URL}/capex/aop/stats`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${await getToken()}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch AOP stats: ${response.statusText}`);
    }

    return response.json();
  },

  // Get departments
  getDepartments: async (): Promise<AOPDepartmentsResponse> => {
    const response = await fetch(`${API_BASE_URL}/capex/aop/departments`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${await getToken()}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch departments: ${response.statusText}`);
    }

    return response.json();
  },

  // Get specific project
  getProject: async (projectId: string): Promise<{ success: boolean; project: AOPProject }> => {
    const response = await fetch(`${API_BASE_URL}/capex/aop/projects/${projectId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${await getToken()}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch AOP project: ${response.statusText}`);
    }

    return response.json();
  },

  // Upload comprehensive AOP file
  uploadComprehensiveAOP: async (file: File): Promise<AOPUploadResponse> => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`${API_BASE_URL}/capex/comprehensive_intake/upload-comprehensive-aop`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${await getToken()}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || `Failed to upload AOP file: ${response.statusText}`);
    }

    return response.json();
  },

  // Upload simple AOP file
  uploadSimpleAOP: async (file: File): Promise<AOPUploadResponse> => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`${API_BASE_URL}/capex/intake/upload-aop`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${await getToken()}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || `Failed to upload AOP file: ${response.statusText}`);
    }

    return response.json();
  },

  // Get AOP financial summary
  getFinancialSummary: async (params?: {
    fiscal_year?: number;
    department?: string;
  }): Promise<AOPFinancialSummaryResponse> => {
    const searchParams = new URLSearchParams();
    if (params?.fiscal_year) searchParams.append('fiscal_year', params.fiscal_year.toString());
    if (params?.department) searchParams.append('department', params.department);

    const response = await fetch(`${API_BASE_URL}/capex/comprehensive_intake/aop-financial-summary?${searchParams}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${await getToken()}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch AOP financial summary: ${response.statusText}`);
    }

    return response.json();
  },

  // Get financial data for specific project
  getProjectFinancialData: async (projectId: string, fiscalYear: number = 2025): Promise<{
    success: boolean;
    financial_data: AOPFinancialData;
  }> => {
    const response = await fetch(`${API_BASE_URL}/capex/comprehensive_intake/aop-financial/${projectId}?fiscal_year=${fiscalYear}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${await getToken()}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch project financial data: ${response.statusText}`);
    }

    return response.json();
  },

  // Download AOP template
  downloadTemplate: async (type: 'simple' | 'comprehensive' = 'comprehensive'): Promise<Blob> => {
    const endpoint = type === 'comprehensive'
      ? '/capex/comprehensive_intake/download-template'
      : '/capex/intake/template';

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${await getToken()}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to download template: ${response.statusText}`);
    }

    return response.blob();
  },
};

// Capex Proposals API
export interface CapexProposal {
  id: string;
  proposal_id: string;
  project_name: string;
  department: string;
  amount: number;
  description?: string;
  aop_project_id?: string;
  project_type?: string | null;
  category?: 'budgeted' | 'unbudgeted';
  risk_level?: string | null;
  timeline_months?: number | null;
  start_date?: string | null;
  end_date?: string | null;
  approval_status: 'draft' | 'pending' | 'approved' | 'rejected' | 'on_hold';
  approval_level?: string | null;
  business_case?: string | null;
  expected_roi?: number | null;
  cost_details?: {
    raw_text: string;
  };
  attachments: any[];
  created_at: string;
  updated_at: string;
  created_by: string;
  // Optional workflow fields for backward compatibility
  workflow_id?: string;
  workflow_status?: string;
  approval_steps?: Array<{
    id: string;
    name: string;
    status: 'pending' | 'completed' | 'failed';
    approver: string;
    completed_at: string | null;
  }>;
}

export interface CapexProposalsResponse {
  items: CapexProposal[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
  has_next: boolean;
  has_prev: boolean;
}

export const capexProposalsApi = {
  // Get capex proposals with pagination
  getProposals: async (params?: {
    page?: number;
    page_size?: number;
    department?: string;
    approval_status?: string;
  }): Promise<CapexProposalsResponse> => {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.append('page', params.page.toString());
    if (params?.page_size) searchParams.append('page_size', params.page_size.toString());
    if (params?.department) searchParams.append('department', params.department);
    if (params?.approval_status) searchParams.append('approval_status', params.approval_status);

    const response = await fetch(`${API_BASE_URL}/capex/proposals?${searchParams}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${await getToken()}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch capex proposals: ${response.statusText}`);
    }

    const data = await response.json();
    return data;
  },

  // Get specific proposal
  getProposal: async (proposalId: string): Promise<{ success: boolean; proposal: CapexProposal }> => {
    const response = await fetch(`${API_BASE_URL}/capex/proposals/${proposalId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${await getToken()}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch capex proposal: ${response.statusText}`);
    }

    return response.json();
  },
};

// Generic API error handler
export const handleApiError = (error: any): string => {
  if (error instanceof Error) {
    return error.message;
  }
  return 'An unexpected error occurred';
}; 