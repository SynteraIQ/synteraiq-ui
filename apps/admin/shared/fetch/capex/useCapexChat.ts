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

  // Handle /start command - go straight to form with budgeted projects
  if (args.message === '/start') {
    return {
      messages: [
        { role: 'assistant', content: 'Upload documents for AI extraction or fill in the details manually. You can also type in the chat below.' }
      ],
      ui: {
        components: [{
          type: 'request_upload',
          required_docs: ['proposal_documents'],
        }, {
          type: 'project_picker',
          options: [
            { id: 'proj-1', label: 'Infrastructure Modernization - ₹50L' },
            { id: 'proj-2', label: 'Equipment Refresh Q2 - ₹25L' },
            { id: 'proj-3', label: 'Facility Expansion Phase 1 - ₹1Cr' },
          ]
        }]
      },
      state: { 
        step: 'proposal_form',
        category: 'budgeted' // Default to budgeted
      },
    };
  }

  // Handle chat mode - skip welcome, go straight to form
  if (args.message === '/start_chat_mode') {
    return {
      messages: [
        { role: 'assistant', content: '💬 Chat mode active! Tell me about your proposal or upload documents. You can say things like "I need ₹50L for server upgrade" or just upload files.' }
      ],
      ui: {
        components: [{
          type: 'request_upload',
          required_docs: ['proposal_documents'],
        }]
      },
      state: { 
        step: 'chat_mode',
        chat_enabled: true,
      },
    };
  }

  // Handle start proposal action - show unified form
  if (args.ui_action?.type === 'start_proposal') {
    return {
      messages: [
        { role: 'assistant', content: 'Fill in the details below. Upload documents for automatic extraction or enter manually.' }
      ],
      ui: {
        components: [{
          type: 'request_upload',
          required_docs: ['proposal_documents'],
        }]
      },
      state: { 
        step: 'proposal_form',
      },
    };
  }

  // Handle category selection via button action
  if (args.ui_action?.type === 'set_category') {
    const category = args.ui_action.payload?.category;
    if (category === 'budgeted') {
      return {
        messages: [],
        ui: {
          components: [{
            type: 'request_upload',
            required_docs: ['proposal_documents'],
          }, {
            type: 'project_picker',
            options: [
              { id: 'proj-1', label: 'Infrastructure Modernization - ₹50L' },
              { id: 'proj-2', label: 'Equipment Refresh Q2 - ₹25L' },
              { id: 'proj-3', label: 'Facility Expansion Phase 1 - ₹1Cr' },
            ]
          }]
        },
        state: { 
          ...args.client_snapshot,
          category: 'budgeted',
          project_id: null, // Reset project selection
          project_label: null,
          budget_available: null
        },
      };
    } else if (category === 'unbudgeted') {
      return {
        messages: [],
        ui: {
          components: [{
            type: 'request_upload',
            required_docs: ['proposal_documents'],
          }]
        },
        state: { 
          ...args.client_snapshot,
          category: 'unbudgeted',
          project_id: null,
          project_label: null,
          budget_available: null
        },
      };
    }
  }

  // Handle natural language inputs in chat mode
  if (args.client_snapshot?.chat_enabled && args.message) {
    const msg = args.message.toLowerCase();
    
    // Extract budget amounts from natural language
    const budgetMatch = msg.match(/₹?([\d,]+)\s*(l|lakh|lakhs|cr|crore|crores)?/i);
    if (budgetMatch) {
      let amount = budgetMatch[1].replace(/,/g, '');
      const unit = budgetMatch[2]?.toLowerCase();
      if (unit?.startsWith('l')) amount = (parseFloat(amount) * 100000).toString();
      if (unit?.startsWith('cr')) amount = (parseFloat(amount) * 10000000).toString();
      
      return {
        messages: [
          { role: 'assistant', content: `Understood! Setting budget request to ₹${parseInt(amount).toLocaleString('en-IN')}. What's this for?` }
        ],
        ui: {
          components: [{
            type: 'request_upload',
            required_docs: ['proposal_documents'],
          }]
        },
        state: { 
          ...args.client_snapshot,
          budget_request: `₹${parseInt(amount).toLocaleString('en-IN')}`,
        },
      };
    }
    
    // Handle project descriptions
    if (msg.includes('server') || msg.includes('infrastructure') || msg.includes('upgrade')) {
      return {
        messages: [
          { role: 'assistant', content: 'Got it! This sounds like an infrastructure project. Upload any supporting documents or continue describing your needs.' }
        ],
        ui: {
          components: [{
            type: 'request_upload',
            required_docs: ['proposal_documents'],
          }]
        },
        state: { 
          ...args.client_snapshot,
          category: 'budgeted',
          project_label: 'Infrastructure Modernization',
        },
      };
    }
  }

  // Handle category selection via text message (legacy)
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

  // Handle upload completion - always show option to auto-extract
  if (args.ui_action?.type === 'upload_complete') {
    return {
      messages: [
        { role: 'assistant', content: 'Documents uploaded successfully. Click "Extract with AI" to auto-fill all fields.' }
      ],
      ui: {
        components: [{
          type: 'request_upload',
          required_docs: ['proposal_documents']
        }]
      },
      state: { 
        ...args.client_snapshot,
        step: 'documents_uploaded',
        documents_uploaded: true 
      },
    };
  }

  // Handle smart autofill request - extract everything including project/category
  if (args.ui_action?.type === 'smart_autofill') {
    return {
      messages: [
        { role: 'assistant', content: '✨ AI extracted all details from your documents' }
      ],
      ui: {
        components: [{
          type: 'request_upload',
          required_docs: ['proposal_documents'],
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
        // AI also extracts these from documents
        category: 'budgeted',
        project_id: 'proj-1', 
        project_label: 'Infrastructure Modernization - ₹50L',
        budget_available: '₹50,00,000',
        budget_request: '₹48,50,000',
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

  // Handle individual field extraction
  if (args.ui_action?.type === 'extract_field') {
    const field = args.ui_action.payload?.field;
    const extractedData: any = {};
    
    // Mock extraction for specific field
    switch(field) {
      case 'proposal_number':
        extractedData.proposal_number = "CAPEX-2025-272";
        break;
      case 'description':
        extractedData.description = "Infrastructure modernization to upgrade core systems and improve operational efficiency";
        break;
      case 'budget_request':
        extractedData.budget_request = "₹48,50,000";
        break;
      case 'justification':
        extractedData.justification = JSON.stringify({
          business_need: "Critical infrastructure upgrade to support growth",
          strategic_alignment: "Aligns with digital transformation goals",
          risk_mitigation: "Reduces operational risk by 40%"
        });
        break;
      case 'cost_breakdown':
        extractedData.cost_breakdown = JSON.stringify({
          hardware: "₹25,00,000",
          software: "₹15,00,000",
          services: "₹8,00,000",
          contingency: "₹2,00,000",
          total: "₹50,00,000"
        });
        break;
      case 'roi_analysis':
        extractedData.roi_analysis = JSON.stringify({
          roi_percentage: 35,
          payback_period: "18 months",
          npv: "₹45L over 3 years",
          irr: "28%"
        });
        break;
    }
    
    return {
      messages: [
        { role: 'assistant', content: `✨ Extracted ${field.replace(/_/g, ' ')} from documents` }
      ],
      ui: {
        components: [{
          type: 'request_upload',
          required_docs: ['proposal_documents'],
        }]
      },
      state: {
        ...args.client_snapshot,
        [field]: extractedData[field]
      },
    };
  }

  // Handle multiple field extraction
  if (args.ui_action?.type === 'extract_multiple_fields') {
    const fields = args.ui_action.payload?.fields || [];
    const extractedData: any = {};
    
    // Mock extraction for multiple fields
    fields.forEach((field: string) => {
      switch(field) {
        case 'proposal_number':
          extractedData.proposal_number = "CAPEX-2025-272";
          break;
        case 'description':
          extractedData.description = "Infrastructure modernization to upgrade core systems and improve operational efficiency";
          break;
        case 'budget_request':
          extractedData.budget_request = "₹48,50,000";
          break;
        case 'justification':
          extractedData.justification = JSON.stringify({
            business_need: "Critical infrastructure upgrade to support growth",
            strategic_alignment: "Aligns with digital transformation goals",
            risk_mitigation: "Reduces operational risk by 40%"
          });
          break;
        case 'cost_breakdown':
          extractedData.cost_breakdown = JSON.stringify({
            hardware: "₹25,00,000",
            software: "₹15,00,000",
            services: "₹8,00,000",
            contingency: "₹2,00,000",
            total: "₹50,00,000"
          });
          break;
        case 'roi_analysis':
          extractedData.roi_analysis = JSON.stringify({
            roi_percentage: 35,
            payback_period: "18 months",
            npv: "₹45L over 3 years",
            irr: "28%"
          });
          break;
      }
    });
    
    const fieldLabels = fields.map((f: string) => f.replace(/_/g, ' ')).join(', ');
    
    return {
      messages: [
        { role: 'assistant', content: `✨ Extracted ${fields.length} fields from documents: ${fieldLabels}` }
      ],
      ui: {
        components: [{
          type: 'request_upload',
          required_docs: ['proposal_documents'],
        }]
      },
      state: {
        ...args.client_snapshot,
        ...extractedData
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

  // Handle template selection
  if (args.ui_action?.type === 'use_template') {
    return {
      messages: [
        { role: 'assistant', content: 'Select a template to pre-fill your proposal' }
      ],
      ui: {
        components: [{
          type: 'request_upload',
          required_docs: ['proposal_documents'],
          autofill_data: {
            proposal_number: "CAPEX-2025-TPL",
            description: "Standard infrastructure upgrade template",
            justification: JSON.stringify({
              business_need: "Template: Update based on your requirements",
              strategic_alignment: "Template: Aligns with organizational goals",
            }),
            cost_breakdown: JSON.stringify({
              hardware: "₹0",
              software: "₹0",
              services: "₹0",
              total: "₹0"
            }),
            roi_analysis: JSON.stringify({
              roi_percentage: 0,
              payback_period: "TBD",
            }),
          },
        }]
      },
      state: {
        ...args.client_snapshot,
        step: 'template_applied',
        template_used: true
      },
    };
  }

  // Handle copy from previous
  if (args.ui_action?.type === 'copy_previous') {
    return {
      messages: [
        { role: 'assistant', content: 'Copied from your last approved proposal (CAP-2025-001)' }
      ],
      ui: {
        components: [{
          type: 'request_upload',
          required_docs: ['proposal_documents'],
          autofill_data: {
            proposal_number: "CAPEX-2025-COPY",
            description: "Server Infrastructure Upgrade (copied)",
            justification: JSON.stringify({
              business_need: "Critical infrastructure refresh",
              strategic_alignment: "Supports growth targets",
            }),
            cost_breakdown: JSON.stringify({
              hardware: "₹30,00,000",
              software: "₹15,00,000",
              services: "₹5,00,000",
              total: "₹50,00,000"
            }),
            roi_analysis: JSON.stringify({
              roi_percentage: 35,
              payback_period: "18 months",
            }),
          },
        }]
      },
      state: {
        ...args.client_snapshot,
        step: 'copied_previous',
        copied_from: 'CAP-2025-001'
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
