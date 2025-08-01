import { Attachment } from "@synteraiq/design-system";

// Approval workflow interfaces
export interface Approver {
  id: string;
  name: string;
  role: string;
  email: string;
}

export interface Decision {
  approver_id: string;
  approver_name: string;
  decision: 'approved' | 'rejected' | 'pending';
  decided_at: string;
  comments?: string;
  approved_amount?: number;
}

export interface ApprovalStep {
  step_number: number;
  name: string;
  approval_level: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed' | 'expired';
  required_approvers: number;
  approvers: Approver[];
  decisions: Decision[];
  timeout_hours: number;
  started_at?: string;
  completed_at?: string;
  expires_at?: string;
}

export interface ApprovalWorkflow {
  workflow_id: string;
  total_steps: number;
  current_step: number;
  status: 'draft' | 'in_progress' | 'completed' | 'failed' | 'cancelled';
  auto_approved: boolean;
  started_at: string;
  expected_completion: string;
  completed_at?: string;
  steps: ApprovalStep[];
}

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
  // Approval workflow
  approval_workflow?: ApprovalWorkflow;
}


// AOP Project interface for dropdown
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
}

// Backend schema interface - matches exactly what the API expects
export interface CapExProposalCreate {
  project_name: string;
  proposal_number: string;
  department: string;
  amount: number;
  description?: string;
  aop_project_id?: string;
  project_type?: 'infrastructure' | 'software' | 'equipment' | 'building' | 'technology' | 'other';
  category?: 'budgeted' | 'unbudgeted';  // New field for budgeted/unbudgeted
  risk_level?: 'low' | 'medium' | 'high' | 'critical';
  timeline_months?: number;
  start_date?: string;
  end_date?: string;
  business_case?: string;
  expected_roi?: number;  // ROI percentage
  cost_details?: string;  // Detailed cost breakdown
  attachments?: Attachment[];  // File attachments
}

export interface RequestCapExProposalCreate extends Omit<CapExProposalCreate, 'cost_details'> {
  cost_details: { raw_text: string };
}

// Frontend display interface for existing proposals
export interface CapExRequest {
  id: string;
  title: string;
  description: string;
  department: string;
  requestor: string;
  amount: number;
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'draft' | 'submitted' | 'under_review' | 'approved' | 'rejected' | 'in_progress';
  category: string;
  justification: string;
  expectedROI: number;
  timeline: string;
  attachments: string[];
  submittedDate: string;
  lastUpdated: string;
  approvers: string[];
  comments: Array<{
    id: string;
    user: string;
    comment: string;
    date: string;
  }>;
  // Approval workflow
  approval_workflow?: ApprovalWorkflow;
}