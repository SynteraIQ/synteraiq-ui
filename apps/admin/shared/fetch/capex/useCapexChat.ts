// @apps/admin/shared/fetch/useCapexChat.ts
import { useMutation } from '@tanstack/react-query';

export type UiComponent =
  | { type: 'project_picker'; options: { id: string; label: string; meta?: any }[] }
  | { type: 'request_upload'; required_docs: string[] }
  | { type: 'autofill_suggestions'; suggestions: { title?: string; vendor_list?: string[]; budget_requested?: number; justification?: string } }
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
        { role: 'assistant', content: 'Welcome! I\'ll help you create a CapEx proposal' }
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
          { role: 'assistant', content: 'Great! Please select from your budgeted projects:' }
        ],
        ui: {
          components: [{
            type: 'project_picker',
            options: [
              { id: 'proj-1', label: 'Infrastructure Modernization - $500K' },
              { id: 'proj-2', label: 'Equipment Refresh Q2 - $250K' },
              { id: 'proj-3', label: 'Facility Expansion Phase 1 - $1M' },
            ]
          }]
        },
        state: { step: 'project_selection', category: 'budgeted' },
      };
    } else if (category === 'unbudgeted') {
      return {
        messages: [
          { role: 'assistant', content: 'I\'ll help you create an unbudgeted CapEx proposal. Please provide the project title and estimated budget.' }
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
            { id: 'proj-1', label: 'Infrastructure Modernization - $500K' },
            { id: 'proj-2', label: 'Equipment Refresh Q2 - $250K' },
            { id: 'proj-3', label: 'Facility Expansion Phase 1 - $1M' },
          ]
        }]
      },
      state: { step: 'project_selection', category: 'budgeted' },
    };
  }

  // Handle project selection
  if (args.ui_action?.type === 'pick_project') {
    // Find the selected project label
    const projectOptions = [
      { id: 'proj-1', label: 'Infrastructure Modernization - $500K' },
      { id: 'proj-2', label: 'Equipment Refresh Q2 - $250K' },
      { id: 'proj-3', label: 'Facility Expansion Phase 1 - $1M' },
    ];
    const selectedProject = projectOptions.find(p => p.id === args.ui_action?.payload?.id);
    
    return {
      messages: [
        { role: 'assistant', content: 'Perfect! Now I need some supporting documents. Please upload your business case and any vendor quotes.' }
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
        category: 'budgeted' 
      },
    };
  }

  // Handle upload completion
  if (args.ui_action?.type === 'upload_complete') {
    return {
      messages: [
        { role: 'assistant', content: 'I\'ve analyzed your documents and extracted key information. Please review these suggestions:' }
      ],
      ui: {
        components: [{
          type: 'autofill_suggestions',
          suggestions: {
            title: 'Infrastructure Modernization Initiative',
            vendor_list: ['TechCorp Solutions', 'Global Systems Inc'],
            budget_requested: 485000,
            justification: 'Critical infrastructure upgrade to support business growth and improve system reliability'
          }
        }]
      },
      state: { 
        step: 'review_autofill',
        documents_uploaded: true 
      },
    };
  }

  // Handle autofill application
  if (args.ui_action?.type === 'apply_autofill') {
    return {
      messages: [
        { role: 'assistant', content: 'Great! I\'ve applied the suggestions. Here\'s your complete proposal:' }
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
          budget: 485000,
          vendors: ['TechCorp Solutions', 'Global Systems Inc'],
          status: 'draft'
        }
      },
    };
  }

  // Handle submission
  if (args.ui_action?.type === 'submit') {
    return {
      messages: [
        { role: 'assistant', content: '✅ Your CapEx proposal has been submitted successfully! Proposal ID: CAP-2024-001. You\'ll receive updates on its approval status.' }
      ],
      ui: { components: [] },
      state: { 
        step: 'completed',
        proposal_id: 'CAP-2024-001' 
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
