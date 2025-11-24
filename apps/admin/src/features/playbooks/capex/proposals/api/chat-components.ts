/**
 * UI Component builders for CapEx Chat System
 * Extracted from useCapexChat.ts for better organization
 */

import { UiComponent } from './chat-types';

export const ChatComponents = {
  /**
   * Quick actions component for common operations
   */
  quickActions: (actions: Array<{ label: string; action: string }>): UiComponent => ({
    type: 'quick_actions',
    actions,
  }),

  /**
   * Summary card component for general information display
   */
  summaryCard: (): UiComponent => ({
    type: 'summary_card',
  }),

  /**
   * Project picker component for AOP project selection
   */
  projectPicker: (options: Array<{ id: string; label: string; meta?: any }>): UiComponent => ({
    type: 'project_picker',
    options,
  }),

  /**
   * File upload request component with autofill data
   */
  requestUpload: (
    required_docs: string[],
    autofill_data?: {
      proposal_number?: string | null;
      description?: string | null;
      justification?: string | null;
      cost_breakdown?: string | null;
      roi_analysis?: string | null;
      budget_request?: string | null;
    },
    confidence_scores?: {
      proposal_number: number;
      description: number;
      justification: number;
      cost_breakdown: number;
      roi_analysis: number;
      overall: number;
    }
  ): UiComponent => ({
    type: 'request_upload',
    required_docs,
    autofill_data,
    confidence_scores,
  }),

  /**
   * Proposals list component with filtering and actions
   */
  proposalsList: (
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
    }>,
    options?: {
      searchable?: boolean;
      selectedProposalId?: string;
      filter?: string;
      actions?: Array<{ label: string; action: string }>;
    }
  ): UiComponent => ({
    type: 'proposals_list',
    proposals,
    searchable: options?.searchable,
    selectedProposalId: options?.selectedProposalId,
    filter: options?.filter,
    actions: options?.actions,
  }),

  /**
   * Proposal detail component for individual proposal view
   */
  proposalDetail: (proposal: {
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
  }): UiComponent => ({
    type: 'proposal_detail',
    proposal,
  }),
};

// Common action sets for reuse
export const CommonActions = {
  proposalView: [
    { label: 'View All Proposals', action: 'view_all_proposals' },
    { label: 'Pending Approvals', action: 'view_pending_approvals' },
    { label: 'My Drafts', action: 'view_draft_proposals' }
  ],
  
  proposalManagement: [
    { label: 'View Details', action: 'view_details' },
    { label: 'Edit', action: 'edit_proposal' },
    { label: 'Submit', action: 'submit_proposal' }
  ],
  
  mainMenu: [
    { label: 'Create Proposal', action: 'start_create' },
    { label: 'View Proposals', action: 'start_view' },
    { label: 'Calculate ROI', action: 'start_roi' },
    { label: 'Analytics', action: 'start_analytics' }
  ],
};