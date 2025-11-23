/**
 * TypeScript types for CapEx Chat System
 * Extracted from useCapexChat.ts for better maintainability
 */

export type UiComponent =
  | { type: 'project_picker'; options: { id: string; label: string; meta?: any }[] }
  | { 
      type: 'request_upload'; 
      required_docs: string[];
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
  | { type: 'summary_card' }
  | { 
      type: 'proposals_list';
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
      filter?: string;
      actions?: Array<{
        label: string;
        action: string;
      }>;
    }
  | {
      type: 'proposal_detail';
      proposal: {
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
    }
  | {
      type: 'quick_actions';
      actions: Array<{
        label: string;
        action: string;
      }>;
    };

export type ChatTurnResponse = {
  messages: { role: 'assistant' | 'user'; content: string }[];
  ui: { components: UiComponent[] };
  state: { [key: string]: any };
};

export interface ChatTurnArgs {
  message: string;
  state?: { [key: string]: any };
  user_context?: {
    user_id?: string;
    department?: string;
    role?: string;
    name?: string;
  };
}

export interface ChatActionArgs {
  action: string;
  data?: { [key: string]: any };
  state?: { [key: string]: any };
  user_context?: {
    user_id?: string;
    department?: string;
    role?: string;
    name?: string;
  };
}

// Configuration constants
export const CHAT_CONFIG = {
  API_BASE: process.env.NEXT_PUBLIC_API_BASE || '',
  USE_MOCK: true, // Set to false when backend is ready
} as const;

// Message patterns for easier maintenance
export const MESSAGE_PATTERNS = {
  START_CREATE: ['/start', '/start_create'] as readonly string[],
  START_VIEW: ['/start_view'] as readonly string[],
  START_ROI: ['/start_roi'] as readonly string[],
  START_ANALYTICS: ['/start_analytics', 'Show me analytics insights for my CapEx proposals'] as readonly string[],
  START_TEMPLATES: ['/start_templates'] as readonly string[],
  START_SEARCH: ['/start_search'] as readonly string[],
  START_CHAT: ['/start_chat_mode'] as readonly string[],
  
  // Proposal queries
  PENDING_PROPOSALS: ['Show me pending CapEx proposals'] as readonly string[],
  APPROVED_PROPOSALS: ['Show me approved CapEx proposals'] as readonly string[],
  DRAFT_PROPOSALS: ['Show me draft CapEx proposals'] as readonly string[],
  ALL_PROPOSALS: ['Show me all CapEx proposals'] as readonly string[],
  ROI_HELP: ['Help me calculate ROI for a CapEx investment'] as readonly string[],
};