/**
 * Mock Service Worker (MSW) Handlers for ChatDrawer Storybook
 * 
 * These handlers intercept API calls and return mock data for Storybook stories.
 */

import { http, HttpResponse, delay } from 'msw';

// Mock chat message response
const createChatResponse = (message: string, context?: string) => {
  const responses: Record<string, string> = {
    'create new proposal': 'I can help you create a new CapEx proposal. Let me guide you through the required fields: Project Name, Budget Amount, Department, and Expected ROI. What would you like to name this proposal?',
    'check budget': 'Based on current data, your department has $450,000 remaining in the CapEx budget for this quarter. Would you like to see a detailed breakdown by category?',
    'budget summary': 'Here is your budget summary:\n\n• Total Allocated: $2,500,000\n• Total Spent: $1,950,000\n• Remaining: $550,000\n• Utilization: 78%\n\nTop spending departments:\n1. IT - $650,000\n2. Operations - $520,000\n3. Marketing - $380,000',
    'approval status': 'You currently have 3 proposals awaiting approval:\n\n1. "Data Center Upgrade" - $250,000 - Pending CFO review\n2. "Marketing Campaign Q1" - $75,000 - Pending Director approval\n3. "Office Renovation" - $120,000 - In committee review',
    'default': `I understand you're asking about "${message}". Let me help you with that. Based on the ${context || 'current'} context, here are some options...`,
  };

  const responseText = responses[message.toLowerCase()] || responses.default;

  return {
    success: true,
    response: {
      id: `msg-${Date.now()}`,
      text: responseText,
      timestamp: new Date().toISOString(),
      agent: context || 'general',
      metadata: {},
    },
    session_id: `session-${Date.now()}`,
  };
};

// Mock mentions search response
const mockMentions = [
  { id: 'file-1', type: 'file', label: 'Budget FY2025.xlsx', path: '/docs/budget-fy2025.xlsx', description: 'Annual budget spreadsheet' },
  { id: 'file-2', type: 'file', label: 'Proposal Template.docx', path: '/docs/proposal-template.docx', description: 'Standard proposal template' },
  { id: 'file-3', type: 'file', label: 'Q4 Report.pdf', path: '/docs/q4-report.pdf', description: 'Quarterly financial report' },
  { id: 'doc-1', type: 'document', label: 'CapEx Policy', content: 'Capital expenditure approval policy...', description: 'Company CapEx guidelines' },
  { id: 'doc-2', type: 'document', label: 'Approval Workflow', content: 'Step-by-step approval process...', description: 'How approvals work' },
  { id: 'model-1', type: 'model', label: 'Claude Opus 4', provider: 'Anthropic', description: 'Most capable model' },
  { id: 'model-2', type: 'model', label: 'GPT-4', provider: 'OpenAI', description: 'Advanced language model' },
  { id: 'agent-1', type: 'agent', label: 'CapEx Assistant', capabilities: ['budget', 'proposals'], description: 'Specialized in CapEx workflows' },
  { id: 'agent-2', type: 'agent', label: 'Knowledge Assistant', capabilities: ['search', 'qa'], description: 'Document Q&A specialist' },
];

export const chatHandlers = [
  // Chat message endpoint
  http.post('/api/v1/chat/message', async ({ request }) => {
    const body = await request.json() as any;
    const message = body.message || '';
    const context = body.context?.current_module || body.agent_type;

    // Simulate network delay
    await delay(1000);

    return HttpResponse.json(createChatResponse(message, context));
  }),

  // Mentions search endpoint
  http.get('/api/v1/chat/mentions/search', async ({ request }) => {
    const url = new URL(request.url);
    const query = url.searchParams.get('query') || '';
    const type = url.searchParams.get('type') || '';

    await delay(300);

    let filtered = mockMentions;

    // Filter by type if specified
    if (type) {
      filtered = filtered.filter((item) => item.type === type);
    }

    // Filter by query
    if (query) {
      const lowerQuery = query.toLowerCase();
      filtered = filtered.filter(
        (item) =>
          item.label.toLowerCase().includes(lowerQuery) ||
          item.description?.toLowerCase().includes(lowerQuery)
      );
    }

    return HttpResponse.json({
      items: filtered,
      total: filtered.length,
      query,
    });
  }),

  // File upload endpoint
  http.post('/api/v1/chat/upload', async ({ request }) => {
    const formData = await request.formData();
    const files = formData.getAll('files');

    await delay(1500);

    return HttpResponse.json({
      success: true,
      files: files.map((file: any, index: number) => ({
        id: `upload-${Date.now()}-${index}`,
        name: file.name,
        size: file.size,
        type: file.type,
        url: `/uploads/${file.name}`,
      })),
    });
  }),

  // Context session endpoint
  http.post('/api/v1/chat/context-session', async ({ request }) => {
    const body = await request.json() as any;

    await delay(500);

    return HttpResponse.json({
      session: {
        id: `session-${Date.now()}`,
        title: body.title || 'New Conversation',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        context_metadata: body.metadata || {},
      },
      suggestions: [
        'What can you help me with?',
        'Show me recent activity',
        'Explain this feature',
      ],
      context: body.metadata || {},
    });
  }),

  // Conversations list endpoint
  http.get('/api/v1/chat/conversations', async () => {
    await delay(400);

    return HttpResponse.json({
      conversations: [
        {
          id: 'conv-1',
          title: 'Budget Discussion',
          updated_at: new Date(Date.now() - 3600000).toISOString(),
          last_message: 'Thanks for the budget summary!',
          context_type: 'dashboard',
        },
        {
          id: 'conv-2',
          title: 'New Proposal Help',
          updated_at: new Date(Date.now() - 7200000).toISOString(),
          last_message: 'I need help creating a proposal...',
          context_type: 'capex-proposals',
        },
        {
          id: 'conv-3',
          title: 'Policy Questions',
          updated_at: new Date(Date.now() - 86400000).toISOString(),
          last_message: 'What is the approval workflow?',
          context_type: 'knowledge-base',
        },
      ],
      total: 3,
    });
  }),
];

// Error handlers for testing error states
export const errorHandlers = [
  http.post('/api/v1/chat/message', async () => {
    await delay(500);
    return HttpResponse.json(
      {
        success: false,
        error: 'Internal server error. Please try again later.',
      },
      { status: 500 }
    );
  }),
];

// Network offline handlers (for offline testing)
export const offlineHandlers = [
  http.post('/api/v1/chat/message', () => {
    return HttpResponse.error();
  }),
];

