import { Priority } from '../../types/priority';
import { ApprovalStatus } from '../../types/status';

export interface Approval {
  id: string;
  workflow_id: string;
  proposal_name: string;
  department: string;
  amount: number;
  requester_name: string;
  requester_email: string;
  request_date: string;
  due_date: string;
  priority: Priority;
  status: ApprovalStatus;
  description: string;
  attachments: any[];
  comments: any[];
  approval_level: string;
  current_step: number;
  total_steps: number;
  approvers: any[];
}