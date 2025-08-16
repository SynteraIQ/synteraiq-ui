// @apps/admin/shared/fetch/useCapexChat.ts
import { useMutation } from '@tanstack/react-query';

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
  | { type: 'summary_card' };

export type ChatTurnResponse = {
  messages: { role: 'assistant' | 'user'; content: string }[];
  ui: { components: UiComponent[] };
  state: any;
  ops?: { id: string; kind: string } | null;
};

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || '';

// Mock implementation for development
const USE_MOCK = true; // Set to false when backend is ready

async function mockTurn(args: {
  session_id: string;
  message?: string | null;
  ui_action?: { type: string; payload?: any } | null;
  client_snapshot?: any;
}): Promise<ChatTurnResponse> {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 500));

  // Handle /start command
  if (args.message === '/start') {
    return {
      messages: [
        { role: 'assistant', content: 'Let\'s create your CapEx proposal' }
      ],
      ui: { components: [] },
      state: { step: 'category_selection' },
    };
  }

  // Handle category selection via button action
  if (args.ui_action?.type === 'set_category') {
    const category = args.ui_action.payload?.category;
    if (category === 'budgeted') {
      return {
        messages: [
          { role: 'assistant', content: 'Select your project' }
        ],
        ui: {
          components: [{
            type: 'project_picker',
            options: [
              { id: 'proj-1', label: 'Infrastructure Modernization - ₹50L' },
              { id: 'proj-2', label: 'Equipment Refresh Q2 - ₹25L' },
              { id: 'proj-3', label: 'Facility Expansion Phase 1 - ₹1Cr' },
            ]
          }]
        },
        state: { step: 'project_selection', category: 'budgeted' },
      };
    } else if (category === 'unbudgeted') {
      return {
        messages: [
          { role: 'assistant', content: 'Enter project title and estimated budget' }
        ],
        ui: { components: [] },
        state: { step: 'unbudgeted_details', category: 'unbudgeted' },
      };
    }
  }

  // Handle category selection via text message
  if (args.message?.toLowerCase().includes('budgeted')) {
    return {
      messages: [
        { role: 'assistant', content: 'Great! Please select from your budgeted projects:' }
      ],
      ui: {
        components: [{
          type: 'project_picker',
          options: [
            { id: 'proj-1', label: 'Infrastructure Modernization - ₹50L' },
            { id: 'proj-2', label: 'Equipment Refresh Q2 - ₹25L' },
            { id: 'proj-3', label: 'Facility Expansion Phase 1 - ₹1Cr' },
          ]
        }]
      },
      state: { step: 'project_selection', category: 'budgeted' },
    };
  }

  // Handle project selection
  if (args.ui_action?.type === 'pick_project') {
    // Find the selected project label and budget
    const projectOptions = [
      { id: 'proj-1', label: 'Infrastructure Modernization - ₹50L', budget: '₹50,00,000' },
      { id: 'proj-2', label: 'Equipment Refresh Q2 - ₹25L', budget: '₹25,00,000' },
      { id: 'proj-3', label: 'Facility Expansion Phase 1 - ₹1Cr', budget: '₹1,00,00,000' },
    ];
    const selectedProject = projectOptions.find(p => p.id === args.ui_action?.payload?.id);
    
    return {
      messages: [
        { role: 'assistant', content: 'Enter budget request and upload attachments' }
      ],
      ui: {
        components: [{
          type: 'request_upload',
          required_docs: ['business_case', 'vendor_quote']
        }]
      },
      state: { 
        step: 'document_upload', 
        project_id: args.ui_action.payload.id,
        project_label: selectedProject?.label || 'Unknown Project',
        budget_available: selectedProject?.budget || '$0',
        category: 'budgeted' 
      },
    };
  }

  // Handle upload completion - just mark as uploaded, don't auto-trigger autofill
  if (args.ui_action?.type === 'upload_complete') {
    return {
      messages: [
        { role: 'assistant', content: 'Documents uploaded successfully. Click Smart Autofill to extract data.' }
      ],
      ui: {
        components: [{
          type: 'request_upload',
          required_docs: ['business_case', 'vendor_quote']
        }]
      },
      state: { 
        ...args.client_snapshot,
        step: 'documents_uploaded',
        documents_uploaded: true 
      },
    };
  }

  // Handle smart autofill request
  if (args.ui_action?.type === 'smart_autofill') {
    return {
      messages: [
        { role: 'assistant', content: 'Analyzing documents and extracting information...' }
      ],
      ui: {
        components: [{
          type: 'request_upload',
          required_docs: ['business_case', 'vendor_quote'],
          autofill_data: {
            proposal_number: "CAPEX-2025-272",
            description: "Infrastructure modernization to upgrade core systems and improve operational efficiency",
            justification: JSON.stringify({
              business_need: "Critical for maintaining competitive advantage",
              strategic_alignment: "Supports 30% projected growth",
              risk_mitigation: "Reduces operational risks"
            }),
            cost_breakdown: JSON.stringify({
              hardware: "₹25,00,000",
              software: "₹15,00,000",
              services: "₹8,00,000",
              contingency: "₹2,00,000",
              total: "₹50,00,000"
            }),
            roi_analysis: JSON.stringify({
              roi_percentage: 35,
              payback_period: "18 months",
              npv: "₹45L over 3 years"
            }),
          },
          confidence_scores: {
            proposal_number: 100.0,
            description: 78.5,
            justification: 82.0,
            cost_breakdown: 75.0,
            roi_analysis: 68.0,
            overall: 80.7
          }
        }]
      },
      state: { 
        ...args.client_snapshot,
        step: 'review_autofill',
        documents_uploaded: true,
        autofill_extracted: true
      },
    };
  }

  // Handle autofill application
  if (args.ui_action?.type === 'apply_autofill') {
    return {
      messages: [
        { role: 'assistant', content: 'Review your complete proposal' }
      ],
      ui: {
        components: [{
          type: 'summary_card'
        }]
      },
      state: {
        step: 'final_review',
        proposal: {
          title: 'Infrastructure Modernization Initiative',
          category: 'budgeted',
          budget: 4850000,
          vendors: ['TechCorp Solutions', 'Global Systems Inc'],
          status: 'draft'
        }
      },
    };
  }

  // Handle review action
  if (args.ui_action?.type === 'review') {
    return {
      messages: [
        { role: 'assistant', content: 'Opening proposal review...' }
      ],
      ui: {
        components: [{
          type: 'summary_card'
        }]
      },
      state: {
        ...args.client_snapshot,
        step: 'review_mode'
      },
    };
  }

  // Handle save as draft
  if (args.ui_action?.type === 'save_draft') {
    const draftId = `DRAFT-${Date.now()}`;
    return {
      messages: [
        { role: 'assistant', content: `✅ Proposal saved as draft - ID: ${draftId}` }
      ],
      ui: {
        components: [{
          type: 'request_upload',
          required_docs: ['business_case', 'vendor_quote'],
          ...args.client_snapshot?.current_component // preserve current state
        }]
      },
      state: { 
        ...args.client_snapshot,
        step: 'draft_saved',
        draft_id: draftId 
      },
    };
  }

  // Handle submission
  if (args.ui_action?.type === 'submit') {
    return {
      messages: [
        { role: 'assistant', content: '✅ Proposal submitted successfully - ID: CAP-2025-001' }
      ],
      ui: { components: [] },
      state: { 
        step: 'completed',
        proposal_id: 'CAP-2025-001' 
      },
    };
  }

  // Default response
  return {
    messages: [
      { role: 'assistant', content: 'I understand. Please continue with your proposal details.' }
    ],
    ui: { components: [] },
    state: {},
  };
}

export const chatAPI = {
  async turn(args: {
    session_id: string;
    message?: string | null;
    ui_action?: { type: string; payload?: any } | null;
    client_snapshot?: any;
  }): Promise<ChatTurnResponse> {
    if (USE_MOCK) {
      return mockTurn(args);
    }

    const res = await fetch(`${API_BASE}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(args),
      credentials: 'include',
    });
    if (!res.ok) throw new Error(`chat ${res.status}`);
    return res.json();
  },
};

export function useChatTurn() {
  return useMutation({
    mutationFn: (args: { session_id: string; message: string; client_snapshot?: any }) =>
      chatAPI.turn({ ...args, ui_action: null }),
  });
}

export function useChatAction() {
  return useMutation({
    mutationFn: (args: { session_id: string; type: string; payload?: any; client_snapshot?: any }) =>
      chatAPI.turn({ session_id: args.session_id, ui_action: { type: args.type, payload: args.payload }, client_snapshot: args.client_snapshot ?? null }),
  });
}
