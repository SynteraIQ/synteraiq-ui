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

  // Handle /start command and action-specific starts
  if (args.message === '/start' || args.message === '/start_create') {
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
  
  // Handle other start actions
  if (args.message === '/start_view') {
    return {
      messages: [
        { role: 'assistant', content: '📊 Here are your recent proposals. You can filter by status, search, or click on any proposal for details.' }
      ],
      ui: {
        components: [
          {
            type: 'quick_actions',
            actions: [
              { label: 'View All Proposals', action: 'view_all_proposals' },
              { label: 'Pending Approvals', action: 'view_pending_approvals' },
              { label: 'My Drafts', action: 'view_draft_proposals' }
            ]
          }
        ]
      },
      state: { 
        step: 'view_proposals',
      },
    };
  }
  
  if (args.message === '/start_roi') {
    return {
      messages: [
        { role: 'assistant', content: '💰 ROI Calculator ready! Enter your investment details or upload a proposal to calculate returns.' }
      ],
      ui: {
        components: [
          {
            type: 'summary_card'
          }
        ]
      },
      state: { 
        step: 'roi_calculator',
      },
    };
  }
  
  // Handle viewing proposals
  if (args.message === 'Show me pending CapEx proposals') {
    // Generate list of pending proposals
    const pendingProposals = [
      {
        id: 'prop-001',
        proposal_no: 'CAP-2025-001',
        name: 'Security Equipment Upgrade',
        amount: '₹25,00,000',
        status: 'pending',
        submitted_date: '5 days ago',
        department: 'Security',
        requester: 'Rajesh Kumar',
        progress: 60
      },
      {
        id: 'prop-003',
        proposal_no: 'CAP-2024-089',
        name: 'Office Renovation - Phase 2',
        amount: '₹45,00,000',
        status: 'pending',
        submitted_date: '1 week ago',
        department: 'Facilities',
        requester: 'Priya Sharma',
        progress: 40
      },
      {
        id: 'prop-004',
        proposal_no: 'CAP-2024-087',
        name: 'Data Center Cooling System',
        amount: '₹32,00,000',
        status: 'pending',
        submitted_date: '10 days ago',
        department: 'IT Infrastructure',
        requester: 'Vikram Patel',
        progress: 75
      },
      {
        id: 'prop-005',
        proposal_no: 'CAP-2024-085',
        name: 'Employee Workspace Modernization',
        amount: '₹18,00,000',
        status: 'pending',
        submitted_date: '2 weeks ago',
        department: 'HR',
        requester: 'Anjali Reddy',
        progress: 25
      }
    ];

    return {
      messages: [
        { 
          role: 'assistant', 
          content: `📋 **Pending CapEx Proposals**

You have ${pendingProposals.length} proposals awaiting approval. Click on any proposal to view detailed status and workflow progress.`
        }
      ],
      ui: { 
        components: [{
          type: 'proposals_list',
          proposals: pendingProposals,
          searchable: true
        }]
      },
      state: { 
        step: 'view_pending',
        filter: 'pending'
      }
    };
  }

  if (args.message === 'Show me approved CapEx proposals') {
    // Generate list of approved proposals
    const approvedProposals = [
      {
        id: 'prop-002',
        proposal_no: 'CAP-2025-002',
        name: 'Cloud Infrastructure Migration',
        amount: '₹1,20,00,000',
        status: 'approved',
        submitted_date: '2 weeks ago',
        department: 'IT Infrastructure',
        requester: 'Amit Singh',
        progress: 100
      },
      {
        id: 'prop-006',
        proposal_no: 'CAP-2024-082',
        name: 'Server Infrastructure Upgrade',
        amount: '₹50,00,000',
        status: 'approved',
        submitted_date: '2 days ago',
        department: 'IT Infrastructure',
        requester: 'Deepak Joshi',
        progress: 100
      },
      {
        id: 'prop-007',
        proposal_no: 'CAP-2024-078',
        name: 'Network Security Tools',
        amount: '₹18,00,000',
        status: 'approved',
        submitted_date: '1 week ago',
        department: 'Security',
        requester: 'Neha Gupta',
        progress: 100
      },
      {
        id: 'prop-008',
        proposal_no: 'CAP-2024-075',
        name: 'Data Center Cooling',
        amount: '₹32,00,000',
        status: 'approved',
        submitted_date: '2 weeks ago',
        department: 'IT Infrastructure',
        requester: 'Sanjay Verma',
        progress: 100
      }
    ];

    return {
      messages: [
        { 
          role: 'assistant', 
          content: `✅ **Approved CapEx Proposals**

Showing ${approvedProposals.length} approved proposals. Total approved amount this quarter: ₹2.20 Cr

**Success Metrics:**
• Average Approval Time: 11 days
• Success Rate: 72%`
        }
      ],
      ui: { 
        components: [{
          type: 'proposals_list',
          proposals: approvedProposals,
          searchable: true
        }]
      },
      state: { 
        step: 'view_approved',
        filter: 'approved'
      }
    };
  }


  // Handle draft submission
  if (args.message && args.message.startsWith('Submit draft proposal ')) {
    const proposalId = args.message.match(/Submit draft proposal (\S+)/)?.[1];
    
    return {
      messages: [
        { 
          role: 'assistant', 
          content: `✅ **Draft Proposal ${proposalId} Submitted Successfully!**

Your proposal has been submitted for approval and the workflow has been initiated.

**Next Steps:**
• Department Head will review within 1-2 days
• Finance team approval typically takes 2-3 days
• You'll receive notifications at each stage

I'll update you when there's progress on your submission.`
        }
      ],
      ui: { 
        components: [] 
      },
      state: { 
        step: 'draft_submitted',
        submitted_proposal_id: proposalId,
        show_back_button: true
      }
    };
  }

  if (args.message === 'Show me draft CapEx proposals') {
    // Generate list of draft proposals
    const draftProposals = [
      {
        id: 'prop-draft-001',
        proposal_no: 'CAP-2025-DRAFT-01',
        name: 'Network Security Enhancement',
        amount: '₹35,00,000',
        status: 'draft',
        submitted_date: '2 hours ago',
        department: 'Security',
        requester: 'Maya Krishnan',
        progress: 0
      },
      {
        id: 'prop-draft-002',
        proposal_no: 'CAP-2025-DRAFT-02',
        name: 'Employee Training Platform',
        amount: '₹28,00,000',
        status: 'draft',
        submitted_date: '1 day ago',
        department: 'HR',
        requester: 'Kiran Nair',
        progress: 0
      },
      {
        id: 'prop-draft-003',
        proposal_no: 'CAP-2025-DRAFT-03',
        name: 'Fleet Vehicle Upgrade',
        amount: '₹42,00,000',
        status: 'draft',
        submitted_date: '3 days ago',
        department: 'Operations',
        requester: 'Ravi Sharma',
        progress: 0
      }
    ];

    return {
      messages: [
        { 
          role: 'assistant', 
          content: `📝 **Draft CapEx Proposals**

Showing ${draftProposals.length} draft proposals that need to be completed and submitted.

**Total Draft Value:** ₹1.05 Cr

💡 **Tips:**
• Complete missing information before submitting
• Use "Submit for Approval" button to move drafts to review
• Drafts are automatically saved as you work

Click on any draft to continue editing or submit when ready.`
        }
      ],
      ui: { 
        components: [{
          type: 'proposals_list',
          proposals: draftProposals,
          searchable: true
        }]
      },
      state: { 
        step: 'view_drafts',
        filter: 'draft'
      }
    };
  }

  // Handle proposal details view - show in proposals list with highlight
  if (args.message && args.message.startsWith('Show details for proposal ')) {
    const proposalId = args.message.replace('Show details for proposal ', '');
    
    // Define allProposals for details view
    const allProposals = [
      {
        id: 'prop-006',
        proposal_no: 'CAP-2024-082',
        name: 'Server Infrastructure Upgrade',
        amount: '₹50,00,000',
        status: 'approved',
        submitted_date: '2 days ago',
        department: 'IT Infrastructure',
        requester: 'Deepak Joshi',
        progress: 100
      },
      {
        id: 'prop-001',
        proposal_no: 'CAP-2025-001',
        name: 'Security Equipment Upgrade',
        amount: '₹25,00,000',
        status: 'pending',
        submitted_date: '5 days ago',
        department: 'Security',
        requester: 'Rajesh Kumar',
        progress: 60
      },
      {
        id: 'prop-draft-001',
        proposal_no: 'CAP-2025-DRAFT-01',
        name: 'Network Security Enhancement',
        amount: '₹35,00,000',
        status: 'draft',
        submitted_date: '2 hours ago',
        department: 'Security',
        requester: 'Maya Krishnan',
        progress: 0
      },
      {
        id: 'prop-003',
        proposal_no: 'CAP-2024-089',
        name: 'Office Renovation - Phase 2',
        amount: '₹45,00,000',
        status: 'pending',
        submitted_date: '1 week ago',
        department: 'Facilities',
        requester: 'Priya Sharma',
        progress: 40
      }
    ];
    
    // Find the selected proposal details
    const selectedProposal = allProposals.find(p => p.id === proposalId);
    
    // Show all proposals with the selected one highlighted
    return {
      messages: [
        { 
          role: 'assistant', 
          content: `📋 **Viewing Proposal ${proposalId}**

**${selectedProposal?.name || 'Proposal'}** - ${selectedProposal?.amount || 'Amount not specified'}

The selected proposal is highlighted in the list below, and detailed information is shown in the right panel.`
        }
      ],
      ui: { 
        components: [{
          type: 'proposals_list',
          proposals: allProposals,
          searchable: true,
          selectedProposalId: proposalId
        }]
      },
      state: { 
        step: 'view_all',
        filter: 'all',
        selected_proposal: proposalId,
        show_proposal_details: true,
        proposal_details: selectedProposal ? {
          ...selectedProposal,
          steps_completed: [
            { step: 'Proposal Created', status: 'completed', timestamp: selectedProposal.submitted_date || 'Recently' },
            { step: 'Documents Uploaded', status: 'completed', timestamp: selectedProposal.submitted_date || 'Recently' },
            { step: 'Submitted for Review', status: selectedProposal.status === 'draft' ? 'pending' : 'completed', timestamp: selectedProposal.status === 'draft' ? 'Not submitted' : selectedProposal.submitted_date || 'Recently' },
            { step: 'Department Head Approval', status: selectedProposal.status === 'approved' ? 'completed' : selectedProposal.status === 'draft' ? 'pending' : 'in_progress', timestamp: 'Pending', approver: 'Rajesh Kumar' },
            { step: 'Finance Review', status: selectedProposal.status === 'approved' ? 'completed' : 'pending', approver: 'Priya Sharma' },
            { step: 'Final Approval', status: selectedProposal.status === 'approved' ? 'completed' : 'pending', approver: 'CFO' }
          ]
        } : null
      }
    };
  }

  if (args.message === 'Show me all CapEx proposals') {
    // Generate list of all proposals (mixed statuses)
    const allProposals = [
      {
        id: 'prop-006',
        proposal_no: 'CAP-2024-082',
        name: 'Server Infrastructure Upgrade',
        amount: '₹50,00,000',
        status: 'approved',
        submitted_date: '2 days ago',
        department: 'IT Infrastructure',
        requester: 'Deepak Joshi',
        progress: 100
      },
      {
        id: 'prop-001',
        proposal_no: 'CAP-2025-001',
        name: 'Security Equipment Upgrade',
        amount: '₹25,00,000',
        status: 'pending',
        submitted_date: '5 days ago',
        department: 'Security',
        requester: 'Rajesh Kumar',
        progress: 60
      },
      {
        id: 'prop-draft-001',
        proposal_no: 'CAP-2025-DRAFT-01',
        name: 'Network Security Enhancement',
        amount: '₹35,00,000',
        status: 'draft',
        submitted_date: '2 hours ago',
        department: 'Security',
        requester: 'Maya Krishnan',
        progress: 0
      },
      {
        id: 'prop-007',
        proposal_no: 'CAP-2024-078',
        name: 'Network Security Tools',
        amount: '₹18,00,000',
        status: 'approved',
        submitted_date: '1 week ago',
        department: 'Security',
        requester: 'Neha Gupta',
        progress: 100
      },
      {
        id: 'prop-003',
        proposal_no: 'CAP-2024-089',
        name: 'Office Renovation - Phase 2',
        amount: '₹45,00,000',
        status: 'pending',
        submitted_date: '1 week ago',
        department: 'Facilities',
        requester: 'Priya Sharma',
        progress: 40
      },
      {
        id: 'prop-009',
        proposal_no: 'CAP-2024-086',
        name: 'ERP System Upgrade',
        amount: '₹65,00,000',
        status: 'submitted',
        submitted_date: '3 days ago',
        department: 'IT Infrastructure',
        requester: 'Arjun Mehta',
        progress: 15
      },
      {
        id: 'prop-002',
        proposal_no: 'CAP-2025-002',
        name: 'Cloud Infrastructure Migration',
        amount: '₹1,20,00,000',
        status: 'approved',
        submitted_date: '2 weeks ago',
        department: 'IT Infrastructure',
        requester: 'Amit Singh',
        progress: 100
      },
      {
        id: 'prop-008',
        proposal_no: 'CAP-2024-075',
        name: 'Data Center Cooling',
        amount: '₹32,00,000',
        status: 'approved',
        submitted_date: '2 weeks ago',
        department: 'IT Infrastructure',
        requester: 'Sanjay Verma',
        progress: 100
      }
    ];

    const approved = allProposals.filter(p => p.status === 'approved').length;
    const pending = allProposals.filter(p => p.status === 'pending').length;
    const submitted = allProposals.filter(p => p.status === 'submitted').length;
    const draft = allProposals.filter(p => p.status === 'draft').length;

    return {
      messages: [
        { 
          role: 'assistant', 
          content: `📊 **All CapEx Proposals**

Showing ${allProposals.length} proposals across all statuses.

**Status Breakdown:**
• ✅ Approved: ${approved} proposals
• ⏳ Pending: ${pending} proposals  
• 📤 Submitted: ${submitted} proposals
• 📝 Draft: ${draft} proposals

Click on any proposal to view details or use search to filter.`
        }
      ],
      ui: { 
        components: [{
          type: 'proposals_list',
          proposals: allProposals,
          searchable: true
        }]
      },
      state: { 
        step: 'view_all',
        filter: 'all'
      }
    };
  }

  if (args.message === 'Help me calculate ROI for a CapEx investment') {
    return {
      messages: [
        { 
          role: 'assistant', 
          content: `💰 **ROI Calculator for CapEx**

Let's calculate the return on your investment. Please provide:

**Basic Information:**
1. Investment Amount (in ₹)
2. Project Type (IT/Infrastructure/Equipment/Other)
3. Expected Project Lifespan (years)

**Expected Benefits:**
- Cost savings per year
- Revenue increase per year
- Productivity gains (hours saved)
- Risk mitigation value

Or you can say something like:
- "Calculate ROI for ₹50L server upgrade saving ₹15L annually"
- "What's the payback period for ₹1Cr investment with 25% annual returns"

I'll help you calculate:
- ROI percentage
- Payback period
- NPV (Net Present Value)
- IRR (Internal Rate of Return)`
        }
      ],
      ui: { components: [] },
      state: { step: 'roi_calculator' }
    };
  }

  if (args.message === '/start_analytics' || args.message === 'Show me analytics insights for my CapEx proposals') {
    return {
      messages: [
        { 
          role: 'assistant', 
          content: `📊 **CapEx Analytics Insights**

Based on your proposal history, here are key insights:

**Performance Metrics:**
• **Approval Rate:** 63% (98 approved out of 156 total)
• **Average Approval Time:** 12 days
• **Budget Utilization:** 78% of allocated CapEx

**Trends This Quarter:**
• Proposals up 12% vs last quarter
• IT infrastructure requests dominate (45% of submissions)
• Fastest approvals: Safety equipment (avg 3 days)
• Slowest approvals: Building renovations (avg 21 days)

**Your Recent Activity:**
• 3 proposals submitted this month
• 2 approved (₹75L total)
• 1 pending review (₹25L)

**AI Recommendations:**
✨ Based on patterns, proposals submitted early in the month have 25% higher approval rates
✨ Including ROI calculations increases approval probability by 40%
✨ Your next proposal window opens in 8 days

What specific analytics would you like to explore? I can help with:
- Department-wise spending analysis
- Approval bottleneck identification  
- ROI comparison across proposals
- Budget forecast for next quarter`
        }
      ],
      ui: {
        components: []
      },
      state: { 
        step: 'analytics',
        mode: 'conversation'
      },
    };
  }
  
  if (args.message === '/start_templates') {
    return {
      messages: [
        { role: 'assistant', content: '📝 Browse our CapEx templates to get started quickly.' }
      ],
      ui: {
        components: [
          {
            type: 'summary_card'
          }
        ]
      },
      state: { 
        step: 'templates',
      },
    };
  }
  
  if (args.message === '/start_search') {
    return {
      messages: [
        { role: 'assistant', content: '🔍 Search for proposals by ID, title, department, or amount. What would you like to find?' }
      ],
      ui: {
        components: [
          {
            type: 'summary_card'
          }
        ]
      },
      state: { 
        step: 'search',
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

  // Handle natural language inputs from welcome screen or chat mode
  if (args.message && !args.message.startsWith('/')) {
    const msg = args.message.toLowerCase();
    
    // Handle tracking proposal request
    if ((msg.includes('track') || msg.includes('status')) && (msg.includes('proposal') || msg.includes('my'))) {
      const lastProposalId = args.client_snapshot?.last_proposal_id;
      
      if (lastProposalId) {
        return {
          messages: [
            { 
              role: 'assistant', 
              content: `📊 **Tracking Proposal ${lastProposalId}**

**Current Status:** 🟡 Under Review
**Stage:** Department Head Approval
**Submitted:** Just now
**Expected Decision:** Within 2-3 business days

**Progress:**
✅ Submitted
🔄 Department Review (in progress)
⏳ Finance Review (pending)
⏳ Final Approval (pending)

**Recent Activity:**
• Just now - Proposal submitted
• Just now - Workflow initiated
• Just now - Assigned to Rajesh Kumar (Dept Head)

I'll notify you as soon as there's an update. You can also say "show pending proposals" to see all your submissions.`
            }
          ],
          ui: { components: [] },
          state: args.client_snapshot,
        };
      } else {
        return {
          messages: [
            { role: 'assistant', content: 'You haven\'t submitted any proposals in this session. Say "show my pending proposals" to see all your active proposals.' }
          ],
          ui: { components: [] },
          state: args.client_snapshot,
        };
      }
    }
    
    // Handle review request
    if (msg.includes('review') && (msg.includes('proposal') || msg.includes('form') || msg.includes('details'))) {
      // Check if we have enough data to review
      if (!args.client_snapshot?.budget_request && !args.client_snapshot?.autofill_data) {
        return {
          messages: [
            { role: 'assistant', content: 'Please fill in the proposal details first before reviewing. You can upload documents for AI extraction or manually enter the information.' }
          ],
          ui: { components: [] },
          state: args.client_snapshot,
        };
      }
      
      return {
        messages: [
          { role: 'assistant', content: '📋 Here\'s your complete proposal review. Please verify all details before submitting.' }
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
    
    // Extract budget amounts from natural language
    const budgetMatch = msg.match(/₹?([\d,]+)\s*(l|lakh|lakhs|cr|crore|crores)?/i);
    
    // Handle messages with budget amounts
    if (budgetMatch && !msg.includes('calculate roi')) {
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
    
    // Handle sample messages from welcome screen
    if (msg.includes('pending proposals')) {
      return {
        messages: [
          { role: 'assistant', content: '📊 Here are your pending proposals:' }
        ],
        ui: {
          components: [
            {
              type: 'proposals_list',
              filter: 'pending',
              actions: [
                { label: 'View Details', action: 'view_details' },
                { label: 'Edit', action: 'edit_proposal' },
                { label: 'Submit', action: 'submit_proposal' }
              ]
            }
          ]
        },
        state: { 
          step: 'view_proposals',
          filter: 'pending'
        },
      };
    }
    
    if (msg.includes('copy') && msg.includes('last approved')) {
      return {
        messages: [
          { role: 'assistant', content: 'Copying from your last approved proposal (CAP-2025-001)...' }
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
    
    if (msg.includes('calculate roi')) {
      let budgetForRoi = 10000000; // Default 1Cr
      if (budgetMatch) {
        let amount = budgetMatch[1].replace(/,/g, '');
        const unit = budgetMatch[2]?.toLowerCase();
        if (unit?.startsWith('l')) amount = (parseFloat(amount) * 100000).toString();
        if (unit?.startsWith('cr')) amount = (parseFloat(amount) * 10000000).toString();
        budgetForRoi = parseInt(amount);
      }
      
      return {
        messages: [
          { role: 'assistant', content: `💰 Calculating ROI for ₹${budgetForRoi.toLocaleString('en-IN')} investment...` }
        ],
        ui: {
          components: [
            {
              type: 'summary_card'
            }
          ]
        },
        state: { 
          step: 'roi_calculator',
          initial_amount: budgetForRoi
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
        budget_available: selectedProject?.budget || '0',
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
        { role: 'assistant', content: '📋 Here\'s your complete proposal review. Please verify all details before submitting.' }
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
          autofill_data: {
            ...args.client_snapshot?.autofill_data,
            [field]: extractedData[field]
          }
        }]
      },
      state: {
        ...args.client_snapshot,
        [field]: extractedData[field],
        autofill_extracted: true  // Set this so Back button works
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
          autofill_data: {
            ...args.client_snapshot?.autofill_data,
            ...extractedData
          }
        }]
      },
      state: {
        ...args.client_snapshot,
        ...extractedData,
        autofill_extracted: true  // Set this so Back button works
      },
    };
  }

  // Handle reset actions for Back button
  if (args.ui_action?.type === 'reset_autofill') {
    // Go back to document upload state, but KEEP the extracted data
    // User can navigate back without losing AI work
    return {
      messages: [],
      ui: {
        components: [{
          type: 'request_upload',
          required_docs: ['proposal_documents'],
          // Keep the autofill data when going back
          autofill_data: args.client_snapshot?.autofill_data || {
            proposal_number: args.client_snapshot?.proposal_number,
            description: args.client_snapshot?.description,
            justification: args.client_snapshot?.justification,
            cost_breakdown: args.client_snapshot?.cost_breakdown,
            roi_analysis: args.client_snapshot?.roi_analysis,
            budget_request: args.client_snapshot?.budget_request,
          }
        }]
      },
      state: {
        ...args.client_snapshot,
        autofill_extracted: false,  // Just mark that we're back at documents step
        // Keep all the data values
        documents_uploaded: true  // Keep this true since docs are still uploaded
      },
    };
  }

  if (args.ui_action?.type === 'reset_documents') {
    // Go back to project selection, clear document state
    const category = args.client_snapshot?.category || 'budgeted';
    return {
      messages: [],
      ui: {
        components: category === 'budgeted' ? [
          {
            type: 'request_upload',
            required_docs: ['proposal_documents'],
          },
          {
            type: 'project_picker',
            options: [
              { id: 'proj-1', label: 'Infrastructure Modernization - ₹50L' },
              { id: 'proj-2', label: 'Equipment Refresh Q2 - ₹25L' },
              { id: 'proj-3', label: 'Facility Expansion Phase 1 - ₹1Cr' },
            ]
          }
        ] : [{
          type: 'request_upload',
          required_docs: ['proposal_documents'],
        }]
      },
      state: {
        ...args.client_snapshot,
        documents_uploaded: false,
        autofill_extracted: false,
        proposal_number: null,
        description: null,
        justification: null,
        cost_breakdown: null,
        roi_analysis: null,
        budget_request: null
      },
    };
  }

  if (args.ui_action?.type === 'reset_project') {
    // Go back to category selection
    return {
      messages: [],
      ui: {
        components: [{
          type: 'request_upload',
          required_docs: ['proposal_documents'],
        }]
      },
      state: {
        step: 'proposal_form',
        category: 'budgeted',
        project_id: null,
        project_label: null,
        budget_available: null,
        documents_uploaded: false,
        autofill_extracted: false
      },
    };
  }

  // Handle view proposal action
  if (args.ui_action?.type === 'view_proposal') {
    const proposalId = args.ui_action.payload?.id;
    
    // Mock proposal detail data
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

  // Handle back to list action
  if (args.ui_action?.type === 'back_to_list') {
    // Return the proposals list
    const proposals = [
      {
        id: `prop-new`,
        proposal_no: args.client_snapshot?.last_proposal_id || 'CAP-2025-NEW',
        name: 'Infrastructure Modernization',
        amount: '₹50,00,000',
        status: 'submitted',
        submitted_date: 'Just now',
        department: 'IT Infrastructure'
      },
      {
        id: 'prop-001',
        proposal_no: 'CAP-2025-001',
        name: 'Security Equipment Upgrade',
        amount: '₹25,00,000',
        status: 'pending',
        submitted_date: '5 days ago',
        department: 'Security'
      },
      {
        id: 'prop-002',
        proposal_no: 'CAP-2025-002',
        name: 'Cloud Infrastructure Migration',
        amount: '₹1,20,00,000',
        status: 'approved',
        submitted_date: '2 weeks ago',
        department: 'IT Infrastructure'
      }
    ];
    
    return {
      messages: [],
      ui: {
        components: [{
          type: 'proposals_list',
          proposals: proposals,
          searchable: true
        }]
      },
      state: {
        ...args.client_snapshot,
        step: 'proposals_list_view'
      }
    };
  }


  // Handle draft submission
  if (args.ui_action?.type === 'submit_draft') {
    const proposalId = args.ui_action.payload?.proposal_id;
    
    return {
      messages: [
        { 
          role: 'assistant', 
          content: `✅ **Draft Proposal Submitted Successfully!**

The proposal has been submitted for approval and the workflow has been initiated.

**Next Steps:**
• Department Head will review within 1-2 days
• Finance team approval typically takes 2-3 days
• You'll receive notifications at each stage

I'll update you when there's progress on your submission.`
        }
      ],
      ui: { 
        components: [] // Clear components after submission
      },
      state: { 
        step: 'draft_submitted',
        submitted_proposal_id: proposalId
      },
    };
  }

  // Handle submission
  if (args.ui_action?.type === 'submit') {
    // Prepare the data for backend submission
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
    
    // Generate list of proposals with the newly submitted one
    const proposals = [
      {
        id: `prop-${Date.now()}`,
        proposal_no: proposalNumber,
        name: proposalData.name,
        amount: amount,
        status: 'submitted',
        submitted_date: 'Just now',
        department: 'IT Infrastructure',
        requester: 'Current User',
        progress: 10
      },
      {
        id: 'prop-draft-001',
        proposal_no: 'CAP-2025-DRAFT-01',
        name: 'Network Security Enhancement',
        amount: '₹35,00,000',
        status: 'draft',
        submitted_date: '2 hours ago',
        department: 'Security',
        requester: 'Maya Krishnan',
        progress: 0
      },
      {
        id: 'prop-001',
        proposal_no: 'CAP-2025-001',
        name: 'Security Equipment Upgrade',
        amount: '₹25,00,000',
        status: 'pending',
        submitted_date: '5 days ago',
        department: 'Security',
        requester: 'Rajesh Kumar',
        progress: 60
      },
      {
        id: 'prop-002',
        proposal_no: 'CAP-2025-002',
        name: 'Cloud Infrastructure Migration',
        amount: '₹1,20,00,000',
        status: 'approved',
        submitted_date: '2 weeks ago',
        department: 'IT Infrastructure',
        requester: 'Amit Singh',
        progress: 100
      },
      {
        id: 'prop-003',
        proposal_no: 'CAP-2024-089',
        name: 'Office Renovation - Phase 2',
        amount: '₹45,00,000',
        status: 'pending',
        submitted_date: '1 week ago',
        department: 'Facilities',
        requester: 'Priya Sharma',
        progress: 40
      }
    ];

    return {
      messages: [
        { 
          role: 'assistant', 
          content: `✅ **Proposal ${proposalNumber} submitted successfully!**

Your proposal has been submitted and the approval workflow has been initiated. Here are all your proposals:`
        }
      ],
      ui: { 
        components: [{
          type: 'proposals_list',
          proposals: proposals,
          searchable: true
        }]
      },
      state: { 
        // Clear the state to reset the form
        step: 'proposals_list_view',
        last_proposal_id: proposalNumber,
        submission_data: proposalData // Store for actual backend call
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
