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
  type: 'project_picker' | 'request_upload' | 'autofill_suggestions' | 'summary_card';
  options?: ProjectOption[];
  required_docs?: string[];
  suggestions?: AutofillSuggestions;
}

export interface ChatTurnResponse {
  messages: ChatMessage[];
  ui: { components: UiComponent[] };
  state: StateSnapshot;
  ops?: { id: string; kind: string } | null;
}