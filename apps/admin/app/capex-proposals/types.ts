export interface Proposal {
  id: string;
  proposal_id: string;
  project_name: string;
  department: string;
  amount: number;
  budgeted_amount: number;
  requested_amount: number;
  approval_status: 'pending' | 'approved' | 'rejected' | 'on_hold';
  created_at: string;
  updated_at: string;
  workflow_id: string;
  workflow_status: string;
  approval_steps: Array<{
    id: string;
    name: string;
    status: 'pending' | 'completed' | 'failed';
    approver: string;
    completed_at: string | null;
  }>;
}