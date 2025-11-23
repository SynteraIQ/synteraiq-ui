import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import React from 'react';
import { ChatDrawer } from './ChatDrawer';
// TODO: Uncomment after running: npm install && npx msw init .storybook/public --save
// import { chatHandlers, errorHandlers, offlineHandlers } from './msw-handlers';
import {
  CAPEX_PROPOSALS_CONTEXT,
  DASHBOARD_CONTEXT,
  KNOWLEDGE_BASE_CONTEXT,
  APPROVALS_CONTEXT,
  SETTINGS_CONTEXT,
  AOP_PROJECTS_CONTEXT,
  GENERAL_CONTEXT,
} from './page-contexts.config';

const meta: Meta<typeof ChatDrawer> = {
  title: 'Chat/ChatDrawer',
  component: ChatDrawer,
  parameters: {
    layout: 'fullscreen',
    // TODO: Uncomment after installing MSW
    // msw: {
    //   handlers: chatHandlers,
    // },
  },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof ChatDrawer>;

// ===========================================
// BASIC STORIES
// ===========================================

export const Default: Story = {
  name: 'Default',
  render: () => {
    const [isOpen, setIsOpen] = useState(true);

    return (
      <div style={{ padding: '2rem', minHeight: '100vh', background: '#f3f4f6' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h1>ChatDrawer - Default</h1>
          <p>Basic ChatDrawer with default configuration and general context.</p>
          <button
            onClick={() => setIsOpen(!isOpen)}
            style={{
              marginTop: '1rem',
              padding: '0.75rem 1.5rem',
              background: '#7c3aed',
              color: 'white',
              border: 'none',
              borderRadius: '0.5rem',
              cursor: 'pointer',
              fontWeight: 'bold',
            }}
          >
            {isOpen ? 'Close' : 'Open'} Chat
          </button>

          <ChatDrawer
            isOpen={isOpen}
            onClose={() => setIsOpen(false)}
            context={GENERAL_CONTEXT}
          />
        </div>
      </div>
    );
  },
};

export const OpenClosed: Story = {
  name: 'Open/Closed States',
  render: () => {
    const [isOpen, setIsOpen] = useState(false);
    const [autoToggle, setAutoToggle] = useState(false);

    // Auto-toggle every 3 seconds
    React.useEffect(() => {
      if (autoToggle) {
        const interval = setInterval(() => {
          setIsOpen((prev) => !prev);
        }, 3000);
        return () => clearInterval(interval);
      }
    }, [autoToggle]);

    return (
      <div style={{ padding: '2rem', minHeight: '100vh', background: '#f3f4f6' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h1>Open/Closed State Testing</h1>
          <p>Toggle the drawer open and closed to test animations.</p>
          
          <div style={{ marginTop: '1rem', display: 'flex', gap: '1rem' }}>
            <button
              onClick={() => setIsOpen(!isOpen)}
              style={{
                padding: '0.75rem 1.5rem',
                background: '#7c3aed',
                color: 'white',
                border: 'none',
                borderRadius: '0.5rem',
                cursor: 'pointer',
                fontWeight: 'bold',
              }}
            >
              {isOpen ? 'Close' : 'Open'} Chat
            </button>

            <button
              onClick={() => setAutoToggle(!autoToggle)}
              style={{
                padding: '0.75rem 1.5rem',
                background: autoToggle ? '#ef4444' : '#10b981',
                color: 'white',
                border: 'none',
                borderRadius: '0.5rem',
                cursor: 'pointer',
                fontWeight: 'bold',
              }}
            >
              {autoToggle ? 'Stop' : 'Start'} Auto-Toggle
            </button>
          </div>

          <p style={{ marginTop: '1rem', color: '#6b7280' }}>
            Status: <strong>{isOpen ? 'Open' : 'Closed'}</strong>
            {autoToggle && ' (Auto-toggling every 3s)'}
          </p>

          <ChatDrawer
            isOpen={isOpen}
            onClose={() => setIsOpen(false)}
            context={GENERAL_CONTEXT}
          />
        </div>
      </div>
    );
  },
};

export const LoadingState: Story = {
  name: 'Loading State',
  render: () => {
    const [isOpen, setIsOpen] = useState(true);

    return (
      <div style={{ padding: '2rem', minHeight: '100vh', background: '#f3f4f6' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h1>Loading State</h1>
          <p>ChatDrawer showing loading animation when AI is responding.</p>
          <p style={{ color: '#6b7280', marginTop: '0.5rem' }}>
            Type a message and send it to see the loading animation.
          </p>
          
          <button
            onClick={() => setIsOpen(!isOpen)}
            style={{
              marginTop: '1rem',
              padding: '0.75rem 1.5rem',
              background: '#7c3aed',
              color: 'white',
              border: 'none',
              borderRadius: '0.5rem',
              cursor: 'pointer',
              fontWeight: 'bold',
            }}
          >
            {isOpen ? 'Close' : 'Open'} Chat
          </button>

          <ChatDrawer
            isOpen={isOpen}
            onClose={() => setIsOpen(false)}
            context={GENERAL_CONTEXT}
            enableTypingIndicator
          />
        </div>
      </div>
    );
  },
};

export const ErrorState: Story = {
  name: 'Error State',
  parameters: {
    // TODO: Uncomment after installing MSW
    // msw: {
    //   handlers: errorHandlers,
    // },
  },
  render: () => {
    const [isOpen, setIsOpen] = useState(true);

    return (
      <div style={{ padding: '2rem', minHeight: '100vh', background: '#f3f4f6' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h1>Error State</h1>
          <p>ChatDrawer showing error state when API fails.</p>
          <p style={{ color: '#ef4444', marginTop: '0.5rem', fontWeight: 'bold' }}>
            Note: All API calls will fail in this story to demonstrate error handling.
          </p>
          
          <button
            onClick={() => setIsOpen(!isOpen)}
            style={{
              marginTop: '1rem',
              padding: '0.75rem 1.5rem',
              background: '#7c3aed',
              color: 'white',
              border: 'none',
              borderRadius: '0.5rem',
              cursor: 'pointer',
              fontWeight: 'bold',
            }}
          >
            {isOpen ? 'Close' : 'Open'} Chat
          </button>

          <ChatDrawer
            isOpen={isOpen}
            onClose={() => setIsOpen(false)}
            context={GENERAL_CONTEXT}
          />
        </div>
      </div>
    );
  },
};

export const EmptyState: Story = {
  name: 'Empty State',
  render: () => {
    const [isOpen, setIsOpen] = useState(true);

    return (
      <div style={{ padding: '2rem', minHeight: '100vh', background: '#f3f4f6' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h1>Empty State</h1>
          <p>ChatDrawer with no messages, showing welcome message and suggestions.</p>
          
          <button
            onClick={() => setIsOpen(!isOpen)}
            style={{
              marginTop: '1rem',
              padding: '0.75rem 1.5rem',
              background: '#7c3aed',
              color: 'white',
              border: 'none',
              borderRadius: '0.5rem',
              cursor: 'pointer',
              fontWeight: 'bold',
            }}
          >
            {isOpen ? 'Close' : 'Open'} Chat
          </button>

          <ChatDrawer
            isOpen={isOpen}
            onClose={() => setIsOpen(false)}
            context={CAPEX_PROPOSALS_CONTEXT}
          />
        </div>
      </div>
    );
  },
};

// ===========================================
// FEATURE STORIES
// ===========================================

export const WithMentions: Story = {
  name: 'With @Mentions',
  render: () => {
    const [isOpen, setIsOpen] = useState(true);

    return (
      <div style={{ padding: '2rem', minHeight: '100vh', background: '#f3f4f6' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h1>@Mentions Feature</h1>
          <p>Type @ in the input to trigger mention autocomplete.</p>
          <ul style={{ marginTop: '1rem', color: '#6b7280' }}>
            <li>Type @ to see files, documents, models, and agents</li>
            <li>Search by typing after the @</li>
            <li>Click or use arrow keys to select</li>
          </ul>
          
          <button
            onClick={() => setIsOpen(!isOpen)}
            style={{
              marginTop: '1rem',
              padding: '0.75rem 1.5rem',
              background: '#7c3aed',
              color: 'white',
              border: 'none',
              borderRadius: '0.5rem',
              cursor: 'pointer',
              fontWeight: 'bold',
            }}
          >
            {isOpen ? 'Close' : 'Open'} Chat
          </button>

          <ChatDrawer
            isOpen={isOpen}
            onClose={() => setIsOpen(false)}
            context={KNOWLEDGE_BASE_CONTEXT}
            enableMentions
          />
        </div>
      </div>
    );
  },
};

export const WithFileAttachments: Story = {
  name: 'With File Attachments',
  render: () => {
    const [isOpen, setIsOpen] = useState(true);

    return (
      <div style={{ padding: '2rem', minHeight: '100vh', background: '#f3f4f6' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h1>File Attachments Feature</h1>
          <p>Upload files to include with your message.</p>
          <ul style={{ marginTop: '1rem', color: '#6b7280' }}>
            <li>Click the paperclip icon to attach files</li>
            <li>Preview attached files before sending</li>
            <li>Remove files with the X button</li>
          </ul>
          
          <button
            onClick={() => setIsOpen(!isOpen)}
            style={{
              marginTop: '1rem',
              padding: '0.75rem 1.5rem',
              background: '#7c3aed',
              color: 'white',
              border: 'none',
              borderRadius: '0.5rem',
              cursor: 'pointer',
              fontWeight: 'bold',
            }}
          >
            {isOpen ? 'Close' : 'Open'} Chat
          </button>

          <ChatDrawer
            isOpen={isOpen}
            onClose={() => setIsOpen(false)}
            context={KNOWLEDGE_BASE_CONTEXT}
            enableAttachments
          />
        </div>
      </div>
    );
  },
};

export const WithTypingIndicator: Story = {
  name: 'With Typing Indicator',
  render: () => {
    const [isOpen, setIsOpen] = useState(true);

    return (
      <div style={{ padding: '2rem', minHeight: '100vh', background: '#f3f4f6' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h1>Typing Indicator</h1>
          <p>Shows animated dots when AI is responding.</p>
          <p style={{ color: '#6b7280', marginTop: '0.5rem' }}>
            Send a message to see the typing animation during the response.
          </p>
          
          <button
            onClick={() => setIsOpen(!isOpen)}
            style={{
              marginTop: '1rem',
              padding: '0.75rem 1.5rem',
              background: '#7c3aed',
              color: 'white',
              border: 'none',
              borderRadius: '0.5rem',
              cursor: 'pointer',
              fontWeight: 'bold',
            }}
          >
            {isOpen ? 'Close' : 'Open'} Chat
          </button>

          <ChatDrawer
            isOpen={isOpen}
            onClose={() => setIsOpen(false)}
            context={GENERAL_CONTEXT}
            enableTypingIndicator
          />
        </div>
      </div>
    );
  },
};

export const WithSuggestedActions: Story = {
  name: 'With Suggested Actions',
  render: () => {
    const [isOpen, setIsOpen] = useState(true);

    return (
      <div style={{ padding: '2rem', minHeight: '100vh', background: '#f3f4f6' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h1>Suggested Actions</h1>
          <p>Quick action buttons for common tasks.</p>
          <p style={{ color: '#6b7280', marginTop: '0.5rem' }}>
            Click action buttons to populate the input with pre-defined prompts.
          </p>
          
          <button
            onClick={() => setIsOpen(!isOpen)}
            style={{
              marginTop: '1rem',
              padding: '0.75rem 1.5rem',
              background: '#7c3aed',
              color: 'white',
              border: 'none',
              borderRadius: '0.5rem',
              cursor: 'pointer',
              fontWeight: 'bold',
            }}
          >
            {isOpen ? 'Close' : 'Open'} Chat
          </button>

          <ChatDrawer
            isOpen={isOpen}
            onClose={() => setIsOpen(false)}
            context={CAPEX_PROPOSALS_CONTEXT}
          />
        </div>
      </div>
    );
  },
};

export const WithConversationHistory: Story = {
  name: 'With Conversation History',
  render: () => {
    const [isOpen, setIsOpen] = useState(true);

    return (
      <div style={{ padding: '2rem', minHeight: '100vh', background: '#f3f4f6' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h1>Conversation History</h1>
          <p>Browse past conversations and continue where you left off.</p>
          <p style={{ color: '#6b7280', marginTop: '0.5rem' }}>
            Click the history icon in the header to see past conversations.
          </p>
          
          <button
            onClick={() => setIsOpen(!isOpen)}
            style={{
              marginTop: '1rem',
              padding: '0.75rem 1.5rem',
              background: '#7c3aed',
              color: 'white',
              border: 'none',
              borderRadius: '0.5rem',
              cursor: 'pointer',
              fontWeight: 'bold',
            }}
          >
            {isOpen ? 'Close' : 'Open'} Chat
          </button>

          <ChatDrawer
            isOpen={isOpen}
            onClose={() => setIsOpen(false)}
            context={GENERAL_CONTEXT}
          />
        </div>
      </div>
    );
  },
};

// ===========================================
// CONTEXT-SPECIFIC STORIES
// ===========================================

export const CapExProposalsContext: Story = {
  name: 'CapEx Proposals Context',
  render: () => {
    const [isOpen, setIsOpen] = useState(true);

    return (
      <div style={{ padding: '2rem', minHeight: '100vh', background: '#f3f4f6' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h1>CapEx Proposals Page</h1>
          <p>ChatDrawer configured for CapEx proposal workflows.</p>
          <ul style={{ marginTop: '1rem', color: '#6b7280' }}>
            <li>Contextual suggestions for proposals</li>
            <li>Quick actions: Summarize, Find similar</li>
            <li>File attachments enabled</li>
          </ul>
          
          <button
            onClick={() => setIsOpen(!isOpen)}
            style={{
              marginTop: '1rem',
              padding: '0.75rem 1.5rem',
              background: '#7c3aed',
              color: 'white',
              border: 'none',
              borderRadius: '0.5rem',
              cursor: 'pointer',
              fontWeight: 'bold',
            }}
          >
            {isOpen ? 'Close' : 'Open'} Chat
          </button>

          <ChatDrawer
            isOpen={isOpen}
            onClose={() => setIsOpen(false)}
            context={CAPEX_PROPOSALS_CONTEXT}
          />
        </div>
      </div>
    );
  },
};

export const DashboardContext: Story = {
  name: 'Dashboard Context',
  render: () => {
    const [isOpen, setIsOpen] = useState(true);

    return (
      <div style={{ padding: '2rem', minHeight: '100vh', background: '#f3f4f6' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h1>Dashboard / Analytics Page</h1>
          <p>ChatDrawer configured for analytics and reporting.</p>
          <ul style={{ marginTop: '1rem', color: '#6b7280' }}>
            <li>Budget summaries and variance analysis</li>
            <li>Spending trends and insights</li>
            <li>Quick actions: Generate report, Export data</li>
          </ul>
          
          <button
            onClick={() => setIsOpen(!isOpen)}
            style={{
              marginTop: '1rem',
              padding: '0.75rem 1.5rem',
              background: '#7c3aed',
              color: 'white',
              border: 'none',
              borderRadius: '0.5rem',
              cursor: 'pointer',
              fontWeight: 'bold',
            }}
          >
            {isOpen ? 'Close' : 'Open'} Chat
          </button>

          <ChatDrawer
            isOpen={isOpen}
            onClose={() => setIsOpen(false)}
            context={DASHBOARD_CONTEXT}
          />
        </div>
      </div>
    );
  },
};

export const KnowledgeBaseContext: Story = {
  name: 'Knowledge Base Context',
  render: () => {
    const [isOpen, setIsOpen] = useState(true);

    return (
      <div style={{ padding: '2rem', minHeight: '100vh', background: '#f3f4f6' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h1>Knowledge Base / Documents Page</h1>
          <p>ChatDrawer configured for document Q&A and search.</p>
          <ul style={{ marginTop: '1rem', color: '#6b7280' }}>
            <li>Search policies and procedures</li>
            <li>Document-specific Q&A with citations</li>
            <li>File uploads enabled for new documents</li>
          </ul>
          
          <button
            onClick={() => setIsOpen(!isOpen)}
            style={{
              marginTop: '1rem',
              padding: '0.75rem 1.5rem',
              background: '#7c3aed',
              color: 'white',
              border: 'none',
              borderRadius: '0.5rem',
              cursor: 'pointer',
              fontWeight: 'bold',
            }}
          >
            {isOpen ? 'Close' : 'Open'} Chat
          </button>

          <ChatDrawer
            isOpen={isOpen}
            onClose={() => setIsOpen(false)}
            context={KNOWLEDGE_BASE_CONTEXT}
          />
        </div>
      </div>
    );
  },
};

export const ApprovalsContext: Story = {
  name: 'Approvals Context',
  render: () => {
    const [isOpen, setIsOpen] = useState(true);

    return (
      <div style={{ padding: '2rem', minHeight: '100vh', background: '#f3f4f6' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h1>Approvals Queue Page</h1>
          <p>ChatDrawer configured for approval workflows.</p>
          <ul style={{ marginTop: '1rem', color: '#6b7280' }}>
            <li>Pending approvals and routing logic</li>
            <li>Escalation policies and history</li>
            <li>Quick actions: Auto-approve, Bulk actions</li>
          </ul>
          
          <button
            onClick={() => setIsOpen(!isOpen)}
            style={{
              marginTop: '1rem',
              padding: '0.75rem 1.5rem',
              background: '#7c3aed',
              color: 'white',
              border: 'none',
              borderRadius: '0.5rem',
              cursor: 'pointer',
              fontWeight: 'bold',
            }}
          >
            {isOpen ? 'Close' : 'Open'} Chat
          </button>

          <ChatDrawer
            isOpen={isOpen}
            onClose={() => setIsOpen(false)}
            context={APPROVALS_CONTEXT}
          />
        </div>
      </div>
    );
  },
};

export const SettingsContext: Story = {
  name: 'Settings Context',
  render: () => {
    const [isOpen, setIsOpen] = useState(true);

    return (
      <div style={{ padding: '2rem', minHeight: '100vh', background: '#f3f4f6' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h1>Settings / Configuration Page</h1>
          <p>ChatDrawer configured for configuration help.</p>
          <ul style={{ marginTop: '1rem', color: '#6b7280' }}>
            <li>Configuration guidance and best practices</li>
            <li>Troubleshooting and diagnostics</li>
            <li>Quick actions: Guided setup, Restore defaults</li>
          </ul>
          
          <button
            onClick={() => setIsOpen(!isOpen)}
            style={{
              marginTop: '1rem',
              padding: '0.75rem 1.5rem',
              background: '#7c3aed',
              color: 'white',
              border: 'none',
              borderRadius: '0.5rem',
              cursor: 'pointer',
              fontWeight: 'bold',
            }}
          >
            {isOpen ? 'Close' : 'Open'} Chat
          </button>

          <ChatDrawer
            isOpen={isOpen}
            onClose={() => setIsOpen(false)}
            context={SETTINGS_CONTEXT}
          />
        </div>
      </div>
    );
  },
};

export const ProjectManagementContext: Story = {
  name: 'Project Management (AOP) Context',
  render: () => {
    const [isOpen, setIsOpen] = useState(true);

    return (
      <div style={{ padding: '2rem', minHeight: '100vh', background: '#f3f4f6' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h1>Project Management / AOP Page</h1>
          <p>ChatDrawer configured for project assistance.</p>
          <ul style={{ marginTop: '1rem', color: '#6b7280' }}>
            <li>Project status and milestone tracking</li>
            <li>Budget vs actuals analysis</li>
            <li>Quick actions: Create report, Update timeline</li>
          </ul>
          
          <button
            onClick={() => setIsOpen(!isOpen)}
            style={{
              marginTop: '1rem',
              padding: '0.75rem 1.5rem',
              background: '#7c3aed',
              color: 'white',
              border: 'none',
              borderRadius: '0.5rem',
              cursor: 'pointer',
              fontWeight: 'bold',
            }}
          >
            {isOpen ? 'Close' : 'Open'} Chat
          </button>

          <ChatDrawer
            isOpen={isOpen}
            onClose={() => setIsOpen(false)}
            context={AOP_PROJECTS_CONTEXT}
          />
        </div>
      </div>
    );
  },
};

// ===========================================
// INTEGRATION STORIES
// ===========================================

export const RealAPIIntegration: Story = {
  name: 'Real API Integration',
  render: () => {
    const [isOpen, setIsOpen] = useState(true);

    return (
      <div style={{ padding: '2rem', minHeight: '100vh', background: '#f3f4f6' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h1>Real API Integration</h1>
          <p>ChatDrawer with MSW-mocked API responses.</p>
          <p style={{ color: '#6b7280', marginTop: '0.5rem' }}>
            Try these queries to see realistic responses:
          </p>
          <ul style={{ marginTop: '0.5rem', color: '#6b7280' }}>
            <li>"create new proposal"</li>
            <li>"check budget"</li>
            <li>"budget summary"</li>
            <li>"approval status"</li>
          </ul>
          
          <button
            onClick={() => setIsOpen(!isOpen)}
            style={{
              marginTop: '1rem',
              padding: '0.75rem 1.5rem',
              background: '#7c3aed',
              color: 'white',
              border: 'none',
              borderRadius: '0.5rem',
              cursor: 'pointer',
              fontWeight: 'bold',
            }}
          >
            {isOpen ? 'Close' : 'Open'} Chat
          </button>

          <ChatDrawer
            isOpen={isOpen}
            onClose={() => setIsOpen(false)}
            context={CAPEX_PROPOSALS_CONTEXT}
            enableMentions
            enableAttachments
            enableTypingIndicator
          />
        </div>
      </div>
    );
  },
};

export const EndToEndChatFlow: Story = {
  name: 'End-to-End Chat Flow',
  render: () => {
    const [isOpen, setIsOpen] = useState(true);

    return (
      <div style={{ padding: '2rem', minHeight: '100vh', background: '#f3f4f6' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h1>End-to-End Conversation Flow</h1>
          <p>Complete multi-turn conversation demonstration.</p>
          <ol style={{ marginTop: '1rem', color: '#6b7280' }}>
            <li>Open chat and see welcome suggestions</li>
            <li>Click a suggestion or type your message</li>
            <li>Watch typing indicator during response</li>
            <li>Continue conversation with follow-up questions</li>
            <li>Use suggested actions for quick tasks</li>
          </ol>
          
          <button
            onClick={() => setIsOpen(!isOpen)}
            style={{
              marginTop: '1rem',
              padding: '0.75rem 1.5rem',
              background: '#7c3aed',
              color: 'white',
              border: 'none',
              borderRadius: '0.5rem',
              cursor: 'pointer',
              fontWeight: 'bold',
            }}
          >
            {isOpen ? 'Close' : 'Open'} Chat
          </button>

          <ChatDrawer
            isOpen={isOpen}
            onClose={() => setIsOpen(false)}
            context={DASHBOARD_CONTEXT}
            enableTypingIndicator
          />
        </div>
      </div>
    );
  },
};

export const MultiContextSwitching: Story = {
  name: 'Multi-Context Switching',
  render: () => {
    const [isOpen, setIsOpen] = useState(true);
    const [currentContext, setCurrentContext] = useState<typeof CAPEX_PROPOSALS_CONTEXT>(CAPEX_PROPOSALS_CONTEXT);

    const contexts = [
      { name: 'CapEx', context: CAPEX_PROPOSALS_CONTEXT },
      { name: 'Dashboard', context: DASHBOARD_CONTEXT },
      { name: 'Knowledge', context: KNOWLEDGE_BASE_CONTEXT },
      { name: 'Approvals', context: APPROVALS_CONTEXT },
      { name: 'Settings', context: SETTINGS_CONTEXT },
      { name: 'Projects', context: AOP_PROJECTS_CONTEXT },
    ];

    return (
      <div style={{ padding: '2rem', minHeight: '100vh', background: '#f3f4f6' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h1>Multi-Context Switching</h1>
          <p>Switch between different page contexts mid-conversation.</p>
          
          <div style={{ marginTop: '1rem', display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <button
              onClick={() => setIsOpen(!isOpen)}
              style={{
                padding: '0.75rem 1.5rem',
                background: '#7c3aed',
                color: 'white',
                border: 'none',
                borderRadius: '0.5rem',
                cursor: 'pointer',
                fontWeight: 'bold',
              }}
            >
              {isOpen ? 'Close' : 'Open'} Chat
            </button>

            <span style={{ color: '#6b7280' }}>Switch context:</span>
            {contexts.map((ctx) => (
              <button
                key={ctx.name}
                onClick={() => setCurrentContext(ctx.context)}
                style={{
                  padding: '0.5rem 1rem',
                  background: currentContext === ctx.context ? '#10b981' : '#e5e7eb',
                  color: currentContext === ctx.context ? 'white' : '#374151',
                  border: 'none',
                  borderRadius: '0.375rem',
                  cursor: 'pointer',
                  fontSize: '0.875rem',
                }}
              >
                {ctx.name}
              </button>
            ))}
          </div>

          <p style={{ marginTop: '1rem', color: '#6b7280', fontStyle: 'italic' }}>
            Current: <strong>{currentContext.title}</strong>
          </p>

          <ChatDrawer
            isOpen={isOpen}
            onClose={() => setIsOpen(false)}
            context={currentContext}
          />
        </div>
      </div>
    );
  },
};

// ===========================================
// EDGE CASE STORIES
// ===========================================

export const LongMessages: Story = {
  name: 'Long Messages',
  render: () => {
    const [isOpen, setIsOpen] = useState(true);

    return (
      <div style={{ padding: '2rem', minHeight: '100vh', background: '#f3f4f6' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h1>Long Messages</h1>
          <p>Test text wrapping and scrolling with long content.</p>
          <p style={{ color: '#6b7280', marginTop: '0.5rem' }}>
            Type a very long message (500+ characters) to test wrapping and textarea expansion.
          </p>
          
          <button
            onClick={() => setIsOpen(!isOpen)}
            style={{
              marginTop: '1rem',
              padding: '0.75rem 1.5rem',
              background: '#7c3aed',
              color: 'white',
              border: 'none',
              borderRadius: '0.5rem',
              cursor: 'pointer',
              fontWeight: 'bold',
            }}
          >
            {isOpen ? 'Close' : 'Open'} Chat
          </button>

          <ChatDrawer
            isOpen={isOpen}
            onClose={() => setIsOpen(false)}
            context={GENERAL_CONTEXT}
          />
        </div>
      </div>
    );
  },
};

export const MultipleFileUploads: Story = {
  name: 'Multiple File Uploads',
  render: () => {
    const [isOpen, setIsOpen] = useState(true);

    return (
      <div style={{ padding: '2rem', minHeight: '100vh', background: '#f3f4f6' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h1>Multiple File Uploads</h1>
          <p>Test batch file upload handling.</p>
          <p style={{ color: '#6b7280', marginTop: '0.5rem' }}>
            Attach multiple files and verify previews, removal, and upload progress.
          </p>
          
          <button
            onClick={() => setIsOpen(!isOpen)}
            style={{
              marginTop: '1rem',
              padding: '0.75rem 1.5rem',
              background: '#7c3aed',
              color: 'white',
              border: 'none',
              borderRadius: '0.5rem',
              cursor: 'pointer',
              fontWeight: 'bold',
            }}
          >
            {isOpen ? 'Close' : 'Open'} Chat
          </button>

          <ChatDrawer
            isOpen={isOpen}
            onClose={() => setIsOpen(false)}
            context={KNOWLEDGE_BASE_CONTEXT}
            enableAttachments
          />
        </div>
      </div>
    );
  },
};

export const NetworkOffline: Story = {
  name: 'Network Offline',
  parameters: {
    // TODO: Uncomment after installing MSW
    // msw: {
    //   handlers: offlineHandlers,
    // },
  },
  render: () => {
    const [isOpen, setIsOpen] = useState(true);

    return (
      <div style={{ padding: '2rem', minHeight: '100vh', background: '#f3f4f6' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h1>Network Offline</h1>
          <p>Test graceful degradation when network is unavailable.</p>
          <p style={{ color: '#ef4444', marginTop: '0.5rem', fontWeight: 'bold' }}>
            Note: All network requests will fail in this story.
          </p>
          
          <button
            onClick={() => setIsOpen(!isOpen)}
            style={{
              marginTop: '1rem',
              padding: '0.75rem 1.5rem',
              background: '#7c3aed',
              color: 'white',
              border: 'none',
              borderRadius: '0.5rem',
              cursor: 'pointer',
              fontWeight: 'bold',
            }}
          >
            {isOpen ? 'Close' : 'Open'} Chat
          </button>

          <ChatDrawer
            isOpen={isOpen}
            onClose={() => setIsOpen(false)}
            context={GENERAL_CONTEXT}
          />
        </div>
      </div>
    );
  },
};

export const MobileResponsive: Story = {
  name: 'Mobile Responsive',
  parameters: {
    viewport: {
      defaultViewport: 'mobile1',
    },
  },
  render: () => {
    const [isOpen, setIsOpen] = useState(true);

    return (
      <div style={{ padding: '1rem', minHeight: '100vh', background: '#f3f4f6' }}>
        <div style={{ maxWidth: '100%', margin: '0 auto' }}>
          <h1 style={{ fontSize: '1.5rem' }}>Mobile View</h1>
          <p style={{ fontSize: '0.875rem' }}>ChatDrawer on mobile device (full-width).</p>
          <p style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '0.5rem' }}>
            Use Storybook viewport controls to test different mobile sizes.
          </p>
          
          <button
            onClick={() => setIsOpen(!isOpen)}
            style={{
              marginTop: '1rem',
              padding: '0.75rem 1.5rem',
              background: '#7c3aed',
              color: 'white',
              border: 'none',
              borderRadius: '0.5rem',
              cursor: 'pointer',
              fontWeight: 'bold',
              fontSize: '0.875rem',
            }}
          >
            {isOpen ? 'Close' : 'Open'} Chat
          </button>

          <ChatDrawer
            isOpen={isOpen}
            onClose={() => setIsOpen(false)}
            context={CAPEX_PROPOSALS_CONTEXT}
            enableAttachments
          />
        </div>
      </div>
    );
  },
};

// ===========================================
// SUGGESTION MODE STORIES
// ===========================================

/**
 * Version 1: Empty State Suggestions Only
 * - Clean and simple
 * - Shows suggestions only when chat is empty
 * - No follow-up suggestions after responses
 */
export const SuggestionModeEmptyOnly: Story = {
  name: '📋 Suggestions: Empty State Only (Version 1)',
  render: () => {
    const [isOpen, setIsOpen] = useState(true);

    return (
      <div style={{ padding: '2rem', minHeight: '100vh', background: '#f3f4f6' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h1>🎯 Version 1: Empty State Suggestions Only</h1>
          <p style={{ marginBottom: '1rem', color: '#6b7280' }}>
            <strong>Clean and simple.</strong> Shows contextual suggestions only when the chat is empty.
            No follow-up suggestions after bot responses.
          </p>
          <div style={{
            padding: '1rem',
            background: '#fef3c7',
            border: '1px solid #fcd34d',
            borderRadius: '0.5rem',
            marginBottom: '1rem'
          }}>
            <strong>💡 Try this:</strong>
            <ol style={{ margin: '0.5rem 0 0 1.5rem', color: '#92400e' }}>
              <li>Open the drawer (it starts empty)</li>
              <li>See contextual suggestions for the Dashboard page</li>
              <li>Click a suggestion to send it</li>
              <li>Notice: No follow-up suggestions appear after the response</li>
            </ol>
          </div>

          <button
            onClick={() => setIsOpen(!isOpen)}
            style={{
              padding: '0.75rem 1.5rem',
              background: '#7c3aed',
              color: 'white',
              border: 'none',
              borderRadius: '0.5rem',
              cursor: 'pointer',
              fontWeight: 'bold',
            }}
          >
            {isOpen ? 'Close' : 'Open'} Chat
          </button>

          <ChatDrawer
            isOpen={isOpen}
            onClose={() => setIsOpen(false)}
            context={DASHBOARD_CONTEXT}
            suggestionMode="empty-only"
          />
        </div>
      </div>
    );
  },
};

/**
 * Version 2: Empty State + Follow-Up Suggestions (DEFAULT)
 * - Full experience
 * - Shows empty state suggestions
 * - Shows follow-up suggestions after bot responses
 */
export const SuggestionModeWithFollowups: Story = {
  name: '🌟 Suggestions: Empty + Follow-ups (Version 2 - DEFAULT)',
  render: () => {
    const [isOpen, setIsOpen] = useState(true);

    return (
      <div style={{ padding: '2rem', minHeight: '100vh', background: '#f3f4f6' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h1>✨ Version 2: Empty State + Follow-Up Suggestions (Default)</h1>
          <p style={{ marginBottom: '1rem', color: '#6b7280' }}>
            <strong>Full conversational experience.</strong> Shows suggestions when empty AND after each bot response.
            This keeps the conversation flowing naturally.
          </p>
          <div style={{
            padding: '1rem',
            background: '#dbeafe',
            border: '1px solid #93c5fd',
            borderRadius: '0.5rem',
            marginBottom: '1rem'
          }}>
            <strong>💡 Try this:</strong>
            <ol style={{ margin: '0.5rem 0 0 1.5rem', color: '#1e3a8a' }}>
              <li>Open the drawer (it starts empty)</li>
              <li>See contextual suggestions for CapEx Proposals</li>
              <li>Click a suggestion or type your own message</li>
              <li><strong>Notice: Follow-up suggestions appear below each bot response!</strong></li>
              <li>Click a follow-up to continue the conversation</li>
            </ol>
          </div>

          <button
            onClick={() => setIsOpen(!isOpen)}
            style={{
              padding: '0.75rem 1.5rem',
              background: '#7c3aed',
              color: 'white',
              border: 'none',
              borderRadius: '0.5rem',
              cursor: 'pointer',
              fontWeight: 'bold',
            }}
          >
            {isOpen ? 'Close' : 'Open'} Chat
          </button>

          <ChatDrawer
            isOpen={isOpen}
            onClose={() => setIsOpen(false)}
            context={CAPEX_PROPOSALS_CONTEXT}
            suggestionMode="with-followups"
          />
        </div>
      </div>
    );
  },
};

/**
 * No Suggestions Mode
 * - Minimal UI
 * - No suggestions at all
 * - User must type everything
 */
export const SuggestionModeNone: Story = {
  name: '🚫 Suggestions: None (Minimal)',
  render: () => {
    const [isOpen, setIsOpen] = useState(true);

    return (
      <div style={{ padding: '2rem', minHeight: '100vh', background: '#f3f4f6' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h1>⚪ No Suggestions Mode</h1>
          <p style={{ marginBottom: '1rem', color: '#6b7280' }}>
            <strong>Minimal interface.</strong> No suggestions shown at all.
            User must type their own messages.
          </p>
          <div style={{
            padding: '1rem',
            background: '#f3f4f6',
            border: '1px solid #d1d5db',
            borderRadius: '0.5rem',
            marginBottom: '1rem'
          }}>
            <strong>💡 Use case:</strong> When you want a clean, distraction-free chat interface
            without any AI-suggested prompts.
          </div>

          <button
            onClick={() => setIsOpen(!isOpen)}
            style={{
              padding: '0.75rem 1.5rem',
              background: '#7c3aed',
              color: 'white',
              border: 'none',
              borderRadius: '0.5rem',
              cursor: 'pointer',
              fontWeight: 'bold',
            }}
          >
            {isOpen ? 'Close' : 'Open'} Chat
          </button>

          <ChatDrawer
            isOpen={isOpen}
            onClose={() => setIsOpen(false)}
            context={GENERAL_CONTEXT}
            suggestionMode="none"
          />
        </div>
      </div>
    );
  },
};

/**
 * Comparison: All Three Suggestion Modes Side by Side
 */
export const SuggestionModesComparison: Story = {
  name: '🔀 Compare All Suggestion Modes',
  render: () => {
    const [mode1Open, setMode1Open] = useState(false);
    const [mode2Open, setMode2Open] = useState(false);
    const [mode3Open, setMode3Open] = useState(false);

    return (
      <div style={{ padding: '2rem', minHeight: '100vh', background: '#f3f4f6' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h1>📊 Compare All Suggestion Modes</h1>
          <p style={{ marginBottom: '2rem', color: '#6b7280' }}>
            Open each drawer to compare how suggestions behave in different modes.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
            {/* Version 1 */}
            <div style={{
              padding: '1.5rem',
              background: 'white',
              borderRadius: '0.5rem',
              border: '2px solid #fcd34d',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
            }}>
              <h3 style={{ marginTop: 0 }}>📋 Version 1</h3>
              <p style={{ fontSize: '0.875rem', color: '#6b7280' }}>Empty State Only</p>
              <ul style={{ fontSize: '0.75rem', color: '#9ca3af', paddingLeft: '1.25rem' }}>
                <li>Clean & simple</li>
                <li>Suggestions when empty</li>
                <li>No follow-ups</li>
              </ul>
              <button
                onClick={() => setMode1Open(true)}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  background: '#fbbf24',
                  color: '#78350f',
                  border: 'none',
                  borderRadius: '0.5rem',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  marginTop: '1rem'
                }}
              >
                Open Version 1
              </button>
            </div>

            {/* Version 2 (Default) */}
            <div style={{
              padding: '1.5rem',
              background: 'white',
              borderRadius: '0.5rem',
              border: '2px solid #7c3aed',
              boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
            }}>
              <h3 style={{ marginTop: 0 }}>✨ Version 2 (Default)</h3>
              <p style={{ fontSize: '0.875rem', color: '#6b7280' }}>Empty + Follow-ups</p>
              <ul style={{ fontSize: '0.75rem', color: '#9ca3af', paddingLeft: '1.25rem' }}>
                <li>Full experience</li>
                <li>Empty state suggestions</li>
                <li><strong>Follow-up suggestions ✓</strong></li>
              </ul>
              <button
                onClick={() => setMode2Open(true)}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  background: '#7c3aed',
                  color: 'white',
                  border: 'none',
                  borderRadius: '0.5rem',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  marginTop: '1rem'
                }}
              >
                Open Version 2
              </button>
            </div>

            {/* Version 3 (None) */}
            <div style={{
              padding: '1.5rem',
              background: 'white',
              borderRadius: '0.5rem',
              border: '2px solid #d1d5db',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
            }}>
              <h3 style={{ marginTop: 0 }}>⚪ No Suggestions</h3>
              <p style={{ fontSize: '0.875rem', color: '#6b7280' }}>Minimal</p>
              <ul style={{ fontSize: '0.75rem', color: '#9ca3af', paddingLeft: '1.25rem' }}>
                <li>Clean interface</li>
                <li>No suggestions</li>
                <li>User types all</li>
              </ul>
              <button
                onClick={() => setMode3Open(true)}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  background: '#9ca3af',
                  color: 'white',
                  border: 'none',
                  borderRadius: '0.5rem',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  marginTop: '1rem'
                }}
              >
                Open Minimal
              </button>
            </div>
          </div>

          <ChatDrawer
            isOpen={mode1Open}
            onClose={() => setMode1Open(false)}
            context={DASHBOARD_CONTEXT}
            suggestionMode="empty-only"
          />
          <ChatDrawer
            isOpen={mode2Open}
            onClose={() => setMode2Open(false)}
            context={CAPEX_PROPOSALS_CONTEXT}
            suggestionMode="with-followups"
          />
          <ChatDrawer
            isOpen={mode3Open}
            onClose={() => setMode3Open(false)}
            context={GENERAL_CONTEXT}
            suggestionMode="none"
          />
        </div>
      </div>
    );
  },
};

