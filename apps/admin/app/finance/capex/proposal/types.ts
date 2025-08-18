/**
 * Type definitions for Proposal IQ module
 */

export interface Proposal {
  id: string;
  name: string;
  amount: string;
  status: ProposalStatus;
  submissionDate: string;
  tatDays: number;
  stagePendingDays: number;
  currentStage: string;
  currentApprover: string | null;
  department: string;
  description?: string;
  justification?: string;
  category?: ProposalCategory;
  priority?: Priority;
  attachments?: Attachment[];
  comments?: Comment[];
  approvalChain?: ApprovalStep[];
}

export type ProposalStatus = 
  | 'draft'
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'on_hold'
  | 'cancelled';

export type ProposalCategory = 
  | 'Technology'
  | 'Infrastructure'
  | 'Equipment'
  | 'Software'
  | 'Facilities'
  | 'Other';

export type Priority = 'low' | 'medium' | 'high' | 'critical';

export interface ApprovalStep {
  id: string;
  approver: string;
  role: string;
  status: 'pending' | 'approved' | 'rejected' | 'skipped';
  date?: string;
  comments?: string;
  sequence: number;
}

export interface Attachment {
  id: string;
  name: string;
  type: string;
  size: number;
  url: string;
  uploadedBy: string;
  uploadedAt: string;
}

export interface Comment {
  id: string;
  text: string;
  author: string;
  timestamp: string;
  type: 'comment' | 'action' | 'system';
}

export interface ProposalFormData {
  title: string;
  description: string;
  department: string;
  category: ProposalCategory;
  amount: string;
  justification: string;
  priority: Priority;
  expectedCompletion?: string;
  vendorDetails?: string;
  attachments?: File[];
}

export interface ConversationState {
  action?: ConversationAction | string;
  message?: string;
  proposal?: Proposal;
  formData?: Partial<ProposalFormData>;
  step?: FormStep;
  selected_proposal_id?: string;
  proposal_data?: ProposalWithWorkflow;
  proposal_id?: string;
  show_proposal_details?: boolean;
  proposal_details?: ProposalWithWorkflow;
}

export type ConversationAction = 
  | 'create'
  | 'edit'
  | 'view'
  | 'approve'
  | 'reject'
  | 'hold'
  | 'chat'
  | 'status_check';

export type FormStep = 
  | 'title'
  | 'description'
  | 'department'
  | 'category'
  | 'amount'
  | 'justification'
  | 'priority'
  | 'review'
  | 'submit';

export interface DashboardFilter {
  status: ProposalStatus | 'all';
  timeRange: 'last7' | 'last30' | 'last90' | 'quarter' | 'all';
  department: string | 'all';
  priority?: Priority | 'all';
}

export interface ProposalMetrics {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  totalValue: string;
  avgApprovalTime: number;
  pendingValue: string;
}

export interface ProposalInsight {
  type: 'info' | 'warning' | 'success' | 'error';
  title: string;
  description: string;
  action?: string;
  actionLabel?: string;
}

export interface ChatMessage {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
  metadata?: {
    action?: ConversationAction;
    proposalId?: string;
    formStep?: FormStep;
  };
}

export interface WorkflowStep {
  step: string;
  status: 'completed' | 'in_progress' | 'pending';
  timestamp?: string;
  approver?: string;
  comments?: string;
}

export interface ProposalWithWorkflow extends Proposal {
  proposal_no?: string;
  submitted_date?: string;
  steps_completed?: WorkflowStep[];
  show_proposal_details?: boolean;
  proposal_details?: ProposalWithWorkflow;
  roi_analysis?: string;
}