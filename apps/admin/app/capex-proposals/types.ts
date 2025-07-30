export interface Proposal {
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