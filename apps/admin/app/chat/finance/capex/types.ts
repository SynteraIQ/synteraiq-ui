// TypeScript types for CapEx Conversation

export interface StateSnapshot {
  step?: 'category_selection' | 'project_selection' | 'document_upload' | 
         'review_autofill' | 'final_review' | 'completed' | 'error';
  proposal_id?: string;
  category?: 'budgeted' | 'unbudgeted';
  project_id?: string;
  documents_uploaded?: boolean;
  proposal?: {
    title: string;
    category: string;
    budget: number;
    vendors?: string[];
    status: 'draft' | 'submitted' | 'approved' | 'rejected';
  };
}

export interface ChatMessage {
  role: 'assistant' | 'user';
  content: string;
}

export interface ProjectOption {
  id: string;
  label: string;
  budget?: number;
  department?: string;
}

export interface AutofillSuggestions {
  title?: string;
  vendor_list?: string[];
  budget_requested?: number;
  justification?: string;
  description?: string;
  roi?: string;
}

export interface UiComponent {
  type: 'project_picker' | 'request_upload' | 'autofill_suggestions' | 'summary_card' | 'proposals_list' | 'proposal_detail' | 'quick_actions';
  options?: ProjectOption[];
  required_docs?: string[];
  suggestions?: AutofillSuggestions;
  proposals?: Array<{
    id: string;
    proposal_no: string;
    name: string;
    amount: string;
    status: string;
    submitted_date: string;
    department?: string;
    requester?: string;
    progress?: number;
  }>;
  searchable?: boolean;
  selectedProposalId?: string;
  proposal?: {
    id: string;
    proposal_no: string;
    name: string;
    amount: string;
    status: string;
    submitted_date?: string;
    department?: string;
    steps_completed: Array<{
      step: string;
      status: 'completed' | 'pending' | 'in_progress';
      timestamp?: string;
    }>;
  };
  actions?: Array<{
    label: string;
    action: string;
  }>;
  autofill_data?: {
    proposal_number?: string | null;
    description?: string | null;
    justification?: string | null;
    cost_breakdown?: string | null;
    roi_analysis?: string | null;
    budget_request?: string | null;
  };
  confidence_scores?: {
    proposal_number: number;
    description: number;
    justification: number;
    cost_breakdown: number;
    roi_analysis: number;
    overall: number;
  };
}

export interface ChatTurnResponse {
  messages: ChatMessage[];
  ui: { components: UiComponent[] };
  state: StateSnapshot;
  ops?: { id: string; kind: string } | null;
}