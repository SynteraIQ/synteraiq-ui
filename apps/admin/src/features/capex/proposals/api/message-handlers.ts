/**
 * Message handlers for CapEx Chat System
 * Extracted from useCapexChat.ts for better organization
 * Contains all the specific message processing logic
 *
 * NOTE: This file contains mock/demo data with hardcoded currency values.
 * The DEMO_CURRENCY constant is used for all mock data examples.
 */

import { ChatTurnResponse, ChatTurnArgs, MESSAGE_PATTERNS } from './chat-types';
import { ChatComponents, CommonActions } from './chat-components';

// Demo/Mock data currency - used for all example values in mock responses
const DEMO_CURRENCY = '₹'; // Intentionally hardcoded for demo consistency

export class MessageHandlers {
  
  /**
   * Handle start commands
   */
  static handleStart(message: string): ChatTurnResponse | null {
    if (MESSAGE_PATTERNS.START_CREATE.includes(message)) {
      return {
        messages: [
          { role: 'assistant', content: 'Upload documents for AI extraction or fill in the details manually. You can also type in the chat below.' }
        ],
        ui: {
          components: [
            ChatComponents.requestUpload(['proposal_documents']),
            ChatComponents.projectPicker([
              { id: 'proj-1', label: 'Infrastructure Modernization - ₹50L' },
              { id: 'proj-2', label: 'Equipment Refresh Q2 - ₹25L' },
              { id: 'proj-3', label: 'Facility Expansion Phase 1 - ₹1Cr' },
            ])
          ]
        },
        state: { 
          step: 'proposal_form',
          category: 'budgeted'
        },
      };
    }

    if (MESSAGE_PATTERNS.START_VIEW.includes(message)) {
      return {
        messages: [
          { role: 'assistant', content: '📊 Here are your recent proposals. You can filter by status, search, or click on any proposal for details.' }
        ],
        ui: {
          components: [ChatComponents.quickActions(CommonActions.proposalView)]
        },
        state: { 
          step: 'view_proposals',
        },
      };
    }

    if (MESSAGE_PATTERNS.START_ROI.includes(message)) {
      return {
        messages: [
          { role: 'assistant', content: '💰 ROI Calculator ready! Enter your investment details or upload a proposal to calculate returns.' }
        ],
        ui: {
          components: [ChatComponents.summaryCard()]
        },
        state: { 
          step: 'roi_calculator',
        },
      };
    }

    if (MESSAGE_PATTERNS.START_ANALYTICS.includes(message)) {
      return {
        messages: [
          { role: 'assistant', content: '📈 Here are your CapEx analytics and insights. I can help you understand trends, approval patterns, and spending patterns.' }
        ],
        ui: {
          components: [ChatComponents.summaryCard()]
        },
        state: { 
          step: 'analytics',
        },
      };
    }

    if (MESSAGE_PATTERNS.START_TEMPLATES.includes(message)) {
      return {
        messages: [
          { role: 'assistant', content: '📝 Browse our CapEx templates to get started quickly.' }
        ],
        ui: {
          components: [ChatComponents.summaryCard()]
        },
        state: { 
          step: 'templates',
        },
      };
    }

    if (MESSAGE_PATTERNS.START_SEARCH.includes(message)) {
      return {
        messages: [
          { role: 'assistant', content: '🔍 Search for proposals by ID, title, department, or amount. What would you like to find?' }
        ],
        ui: {
          components: [ChatComponents.summaryCard()]
        },
        state: { 
          step: 'search',
        },
      };
    }

    if (MESSAGE_PATTERNS.START_CHAT.includes(message)) {
      return {
        messages: [
          { role: 'assistant', content: '💬 Chat mode activated! Ask me anything about your CapEx proposals, and I\'ll help you with the process.' }
        ],
        ui: {
          components: [ChatComponents.quickActions(CommonActions.mainMenu)]
        },
        state: { 
          step: 'chat_mode',
        },
      };
    }

    return null;
  }

  /**
   * Handle proposal queries
   */
  static handleProposalQueries(message: string): ChatTurnResponse | null {
    if (MESSAGE_PATTERNS.PENDING_PROPOSALS.includes(message)) {
      return {
        messages: [
          { role: 'assistant', content: '📊 Here are your pending proposals:' }
        ],
        ui: {
          components: [
            ChatComponents.proposalsList(undefined, {
              filter: 'pending',
              actions: CommonActions.proposalManagement
            })
          ]
        },
        state: { 
          step: 'view_proposals',
          filter: 'pending'
        },
      };
    }

    if (MESSAGE_PATTERNS.APPROVED_PROPOSALS.includes(message)) {
      return {
        messages: [
          { role: 'assistant', content: '✅ Here are your approved proposals:' }
        ],
        ui: {
          components: [
            ChatComponents.proposalsList(undefined, {
              filter: 'approved',
              searchable: true
            })
          ]
        },
        state: { 
          step: 'view_proposals',
          filter: 'approved'
        },
      };
    }

    if (MESSAGE_PATTERNS.DRAFT_PROPOSALS.includes(message)) {
      return {
        messages: [
          { role: 'assistant', content: '📝 Here are your draft proposals:' }
        ],
        ui: {
          components: [
            ChatComponents.proposalsList(undefined, {
              filter: 'draft',
              actions: [
                { label: 'Edit Draft', action: 'edit_draft' },
                { label: 'Submit', action: 'submit_draft' }
              ]
            })
          ]
        },
        state: { 
          step: 'view_proposals',
          filter: 'draft'
        },
      };
    }

    if (MESSAGE_PATTERNS.ALL_PROPOSALS.includes(message)) {
      return {
        messages: [
          { role: 'assistant', content: '📋 Here are all your proposals:' }
        ],
        ui: {
          components: [
            ChatComponents.proposalsList(undefined, {
              searchable: true,
              actions: CommonActions.proposalManagement
            })
          ]
        },
        state: { 
          step: 'view_proposals',
          filter: 'all'
        },
      };
    }

    if (MESSAGE_PATTERNS.ROI_HELP.includes(message)) {
      return {
        messages: [
          { role: 'assistant', content: '💰 I\'ll help you calculate ROI for your CapEx investment. Please provide the investment amount or upload a proposal.' }
        ],
        ui: {
          components: [ChatComponents.summaryCard()]
        },
        state: { 
          step: 'roi_calculator',
        },
      };
    }

    return null;
  }

  /**
   * Handle budget-related messages
   */
  static handleBudgetMessages(message: string): ChatTurnResponse | null {
    const budgetMatch = message.match(/(?:₹|INR|Rs\.?)\s*([0-9,]+(?:\.[0-9]{2})?)|([0-9,]+(?:\.[0-9]{2})?\s*(?:lakh|crore|L|Cr|K))/i);
    
    if (budgetMatch) {
      const budgetStr = budgetMatch[1] || budgetMatch[2];
      const budgetNum = parseFloat(budgetStr.replace(/,/g, ''));
      
      if (budgetNum > 0) {
        return {
          messages: [
            { role: 'assistant', content: `💰 I see you mentioned ₹${budgetNum.toLocaleString('en-IN')}. Let me help you with ROI calculations or proposal setup.` }
          ],
          ui: {
            components: [ChatComponents.summaryCard()]
          },
          state: { 
            step: 'budget_discussion',
            budget: budgetNum
          },
        };
      }
    }

    return null;
  }

  /**
   * Handle general conversational messages
   */
  static handleGeneral(message: string): ChatTurnResponse {
    // Default response for unmatched messages
    return {
      messages: [
        { role: 'assistant', content: 'I can help you with CapEx proposals, ROI calculations, and analytics. What would you like to do today?' }
      ],
      ui: {
        components: [ChatComponents.quickActions(CommonActions.mainMenu)]
      },
      state: { 
        step: 'general_help',
      },
    };
  }

  /**
   * Main message routing function
   */
  static async processMessage(args: ChatTurnArgs): Promise<ChatTurnResponse> {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));

    const message = args.message?.trim() || '';

    // Try each handler in order
    let response = this.handleStart(message);
    if (response) return response;

    response = this.handleProposalQueries(message);
    if (response) return response;

    response = this.handleBudgetMessages(message);
    if (response) return response;

    // Default fallback
    return this.handleGeneral(message);
  }
}