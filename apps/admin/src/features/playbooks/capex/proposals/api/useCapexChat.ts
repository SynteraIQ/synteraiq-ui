/**
 * CapEx Chat Hook - Refactored to use modular components
 * Uses extracted API, types, and handlers for better maintainability
 *
 * NOTE: This file contains mock/demo data with hardcoded currency values.
 * The DEMO_CURRENCY constant is used for all mock data examples.
 */

import { useMutation } from '@tanstack/react-query';
import { chatAPI as baseChatAPI } from './chat-api';
import { MessageHandlers } from './message-handlers';
import {
  ChatTurnResponse,
  ChatTurnArgs,
  ChatActionArgs,
  UiComponent,
  CHAT_CONFIG
} from './chat-types';

// Demo/Mock data currency - used for all example values in mock responses
const DEMO_CURRENCY = '₹'; // Intentionally hardcoded for demo consistency

/**
 * Enhanced mock implementation using modular message handlers
 */
async function mockTurn(args: {
  session_id: string;
  message?: string | null;
  ui_action?: { type: string; payload?: any } | null;
  client_snapshot?: any;
}): Promise<ChatTurnResponse> {
  // For text messages, use the new MessageHandlers
  if (args.message && !args.ui_action) {
    return MessageHandlers.processMessage({
      message: args.message,
      state: args.client_snapshot,
      user_context: {
        user_id: 'current_user',
        department: 'IT',
        role: 'manager',
        name: 'Current User'
      }
    });
  }

  // Handle UI actions - keeping the existing logic for now
  // Tracked for refactor: extract into dedicated action handlers (see CapEx chat flow).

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
          project_id: null,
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

  // Handle project selection
  if (args.ui_action?.type === 'pick_project') {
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
        budget_available: selectedProject?.budget || '0',
        category: 'budgeted' 
      },
    };
  }

  // Handle upload completion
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

  // Handle smart autofill request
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
            budget_request: "₹48,50,000",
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

  // Handle submission
  if (args.ui_action?.type === 'submit') {
    const proposalData = {
      name: args.client_snapshot?.project_label || args.client_snapshot?.project_name || 'CapEx Proposal',
      description: args.client_snapshot?.description || args.client_snapshot?.autofill_data?.description || '',
      justification: args.client_snapshot?.justification || args.client_snapshot?.autofill_data?.justification || '',
      payback_roi: args.client_snapshot?.roi_analysis || args.client_snapshot?.autofill_data?.roi_analysis || '',
      proposal_number: args.client_snapshot?.proposal_number || args.client_snapshot?.autofill_data?.proposal_number || 'CAP-2025-001',
      category: args.client_snapshot?.category || 'budgeted',
      aop_project_id: args.client_snapshot?.project_id,
      budget_requested: parseFloat((args.client_snapshot?.budget_request || args.client_snapshot?.autofill_data?.budget_request || '0').replace(/[₹,]/g, '')),
      cost_breakdown: args.client_snapshot?.cost_breakdown || args.client_snapshot?.autofill_data?.cost_breakdown,
    };
    
    const proposalNumber = proposalData.proposal_number;
    const amount = args.client_snapshot?.budget_request || args.client_snapshot?.autofill_data?.budget_request || '₹0';
    
    return {
      messages: [
        { 
          role: 'assistant', 
          content: `✅ **Proposal ${proposalNumber} submitted successfully!**\n\nYour proposal has been submitted and the approval workflow has been initiated.`
        }
      ],
      ui: { 
        components: []
      },
      state: { 
        step: 'submitted',
        last_proposal_id: proposalNumber,
        submission_data: proposalData
      },
    };
  }

  // Handle view proposal action
  if (args.ui_action?.type === 'view_proposal') {
    const proposalId = args.ui_action.payload?.id;
    
    const proposalDetail = {
      id: proposalId,
      proposal_no: proposalId === `prop-${args.client_snapshot?.last_proposal_id}` ? args.client_snapshot.last_proposal_id : 'CAP-2025-001',
      name: 'Infrastructure Modernization',
      amount: '₹50,00,000',
      status: 'submitted',
      submitted_date: 'Just now',
      department: 'IT Infrastructure',
      steps_completed: [
        { step: 'Proposal Created', status: 'completed' as const, timestamp: 'Just now' },
        { step: 'Documents Uploaded', status: 'completed' as const, timestamp: 'Just now' },
        { step: 'Submitted for Review', status: 'completed' as const, timestamp: 'Just now' },
        { step: 'Department Head Approval', status: 'in_progress' as const, timestamp: 'Pending' },
        { step: 'Finance Review', status: 'pending' as const },
        { step: 'Final Approval', status: 'pending' as const }
      ]
    };
    
    return {
      messages: [
        { role: 'assistant', content: `Showing details for proposal ${proposalDetail.proposal_no}` }
      ],
      ui: {
        components: [{
          type: 'proposal_detail',
          proposal: proposalDetail
        }]
      },
      state: {
        ...args.client_snapshot,
        step: 'proposal_detail_view',
        viewing_proposal: proposalId
      }
    };
  }

  // Default response
  return {
    messages: [
      { role: 'assistant', content: 'I can help you with CapEx proposals, ROI calculations, and analytics. What would you like to do today?' }
    ],
    ui: { components: [] },
    state: args.client_snapshot || {},
  };
}

/**
 * Enhanced chat API that uses both new modular handlers and existing UI actions
 */
export const enhancedChatAPI = {
  async turn(args: {
    session_id: string;
    message?: string | null;
    ui_action?: { type: string; payload?: any } | null;
    client_snapshot?: any;
  }): Promise<ChatTurnResponse> {
    if (CHAT_CONFIG.USE_MOCK) {
      return mockTurn(args);
    }

    // Use the real API from chat-api.ts
    return baseChatAPI.submitMessage({
      message: args.message || '',
      state: args.client_snapshot,
      user_context: {
        user_id: 'current_user',
        department: 'IT',
        role: 'manager',
        name: 'Current User'
      }
    });
  },
};

/**
 * React hooks - simplified and focused
 */
export function useChatTurn() {
  return useMutation({
    mutationFn: (args: { session_id: string; message: string; client_snapshot?: any }) =>
      enhancedChatAPI.turn({ ...args, ui_action: null }),
  });
}

export function useChatAction() {
  return useMutation({
    mutationFn: (args: { session_id: string; type: string; payload?: any; client_snapshot?: any }) =>
      enhancedChatAPI.turn({ 
        session_id: args.session_id, 
        ui_action: { type: args.type, payload: args.payload }, 
        client_snapshot: args.client_snapshot ?? null 
      }),
  });
}

// Re-export types and API for backward compatibility
export type { UiComponent, ChatTurnResponse };

// Legacy chatAPI export for compatibility with existing code
export const chatAPI = enhancedChatAPI;