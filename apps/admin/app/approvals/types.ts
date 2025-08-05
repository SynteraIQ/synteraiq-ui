import { Priority } from '../../types/priority';
import { ApprovalStatus } from '../../types/status';

export interface ApprovalWorkflowStep {
  step_number: number;
  name: string;
  approval_level: string;
  status: 'pending' | 'completed' | 'failed' | 'in_progress' | 'expired';
  required_approvers: number;
  approvers: Array<{
    id: string;
    name: string;
    role: string;
    email: string;
  }>;
  decisions: Array<{
    approver_id: string;
    approver_name: string;
    decision: 'approved' | 'rejected';
    decided_at: string;
    comments: string;
    approved_amount: number;
  }>;
  timeout_hours?: number;
  started_at?: string;
  completed_at?: string;
  expires_at?: string;
}

export interface ApprovalWorkflow {
  workflow_id: string;
  total_steps: number;
  current_step: number;
  status: 'in_progress' | 'completed' | 'failed';
  auto_approved: boolean;
  started_at: string;
  expected_completion?: string;
  completed_at?: string;
  steps: ApprovalWorkflowStep[];
}

export interface Approval {
  id: string;
  proposal_id?: string;
  project_name?: string;
  workflow_id?: string;
  proposal_name?: string;
  department: string;
  amount: number;
  requester_name?: string;
  requester_email?: string;
  request_date?: string;
  due_date?: string;
  priority?: Priority;
  status: ApprovalStatus;
  description?: string;
  attachments?: any[];
  comments?: any[];
  approval_level?: string;
  current_step?: number;
  total_steps?: number;
  approvers?: any[];
  approval_workflow?: ApprovalWorkflow;
  created_at: string;
  updated_at: string;
}