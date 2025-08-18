'use client';

import React, { useState } from 'react';
import ProposalConversation from './components/ProposalConversation';
import { ProposalInsightsPanel } from './components/ProposalInsightsPanel';
import { ProposalDetailsPanel } from './components/ProposalDetailsPanel';
import {
  Button,
  ChatProvider
} from '@synteraiq/design-system';
import {
  X,
  ChevronLeft,
  FileSignature,
  Search
} from 'lucide-react';
import type {
  Proposal,
  ConversationState,
  DashboardFilter,
  ProposalWithWorkflow
} from './types';
import { useFetchCapexProposals } from '@/shared/fetch/capex/useFetchCapexProposals';
import { ProposalsList } from './components/ProposalsList';

export default function ProposalAgentPage() {
  const [conversationState, setConversationState] = useState<ConversationState | null>(null);
  const [sessionId, setSessionId] = useState<string>(`capex-proposal:${crypto.randomUUID()}`);
  const [showInsights, setShowInsights] = useState(true); // Show by default
  const [activeTab, setActiveTab] = useState<'details' | 'insights'>('insights'); // Start with insights
  const [selectedProposal, setSelectedProposal] = useState<ProposalWithWorkflow | null>(null);

  const { data: proposalsResponse } = useFetchCapexProposals();
  const proposals = proposalsResponse?.proposals || [];

  const handleProposalClick = (id: string) => {
    const proposal = proposals.find((p: any) => p.id === id);
    if (!proposal) return;
    // Create proposal with steps_completed for details panel
    const proposalWithSteps: ProposalWithWorkflow = {
      ...proposal as any,
      proposal_no: proposal.id, // Map id to proposal_no for compatibility
      submitted_date: proposal.submitted_at,
      steps_completed: [
        { step: 'Proposal Created', status: 'completed' as const, timestamp: proposal.submitted_at || 'Recently' },
        { step: 'Documents Uploaded', status: 'completed' as const, timestamp: proposal.submitted_at || 'Recently' },
        { step: 'Submitted for Review', status: proposal.status === 'draft' ? 'pending' as const : 'completed' as const, timestamp: proposal.status === 'draft' ? 'Not submitted' : proposal.submitted_at || 'Recently' },
        { step: 'Department Head Approval', status: proposal.status === 'approved' ? 'completed' as const : proposal.status === 'draft' ? 'pending' as const : 'in_progress' as const, timestamp: 'Pending', approver: (proposal as any).currentApprover || 'Rajesh Kumar' },
        { step: 'Finance Review', status: proposal.status === 'approved' ? 'completed' as const : 'pending' as const, approver: 'Priya Sharma' },
        { step: 'Final Approval', status: proposal.status === 'approved' ? 'completed' as const : 'pending' as const, approver: 'CFO' }
      ]
    };

    setSelectedProposal(proposalWithSteps);
    setActiveTab('details');
    setShowInsights(true);
    setConversationState({
      message: `Analyze proposal ${proposal.id}`,
      action: 'analyze_proposal',
      selected_proposal_id: proposal.id,
      proposal_data: proposalWithSteps
    });
  };

  const handleSubmitDraft = (id: string) => {
    setConversationState({
      message: `Submit draft proposal ${id} for approval`,
      action: 'submit_draft',
      proposal_id: id
    });
  };


  return (
    <div className="flex h-[calc(100vh-var(--header-h,64px))] bg-background">
      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Welcome Message & Quick Actions */}
        {!conversationState && (
          <div className="flex-1 overflow-hidden">
            <div className="h-full px-6 py-4 space-y-4">
              {/* Welcome Section for Proposal IQ */}
              <div className="flex items-center gap-3 mb-4">
                <div className="flex items-center justify-center w-8 h-8 bg-gradient-to-br from-blue-500/20 to-blue-600/20 rounded-lg">
                  <FileSignature className="h-4 w-4 text-blue-600" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold">Proposal IQ</h2>
                  <p className="text-xs text-muted-foreground">
                    AI-powered CapEx proposal management
                  </p>
                </div>
              </div>


              {/* Proposals Overview Cards */}
              <div className="grid grid-cols-4 gap-2 mb-4">
                <div className="p-2 bg-blue-50 dark:bg-blue-950/30 rounded-lg border">
                  <div className="text-lg font-semibold text-blue-600">{proposals.length}</div>
                  <div className="text-xs text-muted-foreground">Total Proposals</div>
                </div>
                <div className="p-2 bg-yellow-50 dark:bg-yellow-950/30 rounded-lg border">
                  <div className="text-lg font-semibold text-yellow-600">{proposals.filter(p => p.status === 'pending').length}</div>
                  <div className="text-xs text-muted-foreground">Pending Review</div>
                </div>
                <div className="p-2 bg-green-50 dark:bg-green-950/30 rounded-lg border">
                  <div className="text-lg font-semibold text-green-600">{proposals.filter(p => p.status === 'approved').length}</div>
                  <div className="text-xs text-muted-foreground">Approved</div>
                </div>
                <div className="p-2 bg-gray-50 dark:bg-gray-950/30 rounded-lg border">
                  <div className="text-lg font-semibold text-gray-600">{proposals.filter(p => p.status === 'draft').length}</div>
                  <div className="text-xs text-muted-foreground">Drafts</div>
                </div>
              </div>

              {/* Proposals Dashboard */}
              <div className="flex-1 flex flex-col min-h-0">
                <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                  <ProposalsList
                    proposals={proposals}
                    searchable={true}
                    selectedProposalId={selectedProposal?.id}
                    onProposalClick={handleProposalClick}
                    onSubmitDraft={handleSubmitDraft}
                  />
                </div>
              </div>

              {/* Quick Chat Bar */}
              <div className="border-t pt-3 mt-4">
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Ask about proposals, create new ones, or get insights..."
                    className="flex-1 text-sm border rounded-lg px-3 py-2 bg-background focus:outline-none focus:ring-2 focus:ring-primary/20"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && e.currentTarget.value.trim()) {
                        setConversationState({ message: e.currentTarget.value.trim() });
                        e.currentTarget.value = '';
                      }
                    }}
                  />
                  <button
                    className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm hover:bg-primary/90 transition-colors"
                    onClick={(e) => {
                      const input = e.currentTarget.previousElementSibling as HTMLInputElement;
                      if (input?.value.trim()) {
                        setConversationState({ message: input.value.trim() });
                        input.value = '';
                      }
                    }}
                  >
                    Send
                  </button>
                </div>
                <div className="flex flex-wrap gap-2 mt-3">
                  <div className="text-xs text-muted-foreground mb-1">Try asking:</div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => setConversationState({ message: "I need ₹50L for server upgrade" })}
                      className="inline-flex items-center px-3 py-1.5 text-xs bg-background border border-border rounded-full hover:bg-muted/50 hover:border-primary/30 transition-all duration-200 shadow-sm hover:shadow-md"
                    >
                      <span className="text-muted-foreground mr-1">💰</span>
                      ₹50L for server upgrade
                    </button>
                    <button
                      onClick={() => setConversationState({ message: "Show pending approvals" })}
                      className="inline-flex items-center px-3 py-1.5 text-xs bg-background border border-border rounded-full hover:bg-muted/50 hover:border-primary/30 transition-all duration-200 shadow-sm hover:shadow-md"
                    >
                      <span className="text-muted-foreground mr-1">📋</span>
                      Show pending approvals
                    </button>
                    <button
                      onClick={() => setConversationState({ message: "Calculate ROI for ₹1Cr investment" })}
                      className="inline-flex items-center px-3 py-1.5 text-xs bg-background border border-border rounded-full hover:bg-muted/50 hover:border-primary/30 transition-all duration-200 shadow-sm hover:shadow-md"
                    >
                      <span className="text-muted-foreground mr-1">📊</span>
                      Calculate ROI for ₹1Cr
                    </button>
                    <button
                      onClick={() => setConversationState({ message: "Track my proposal status" })}
                      className="inline-flex items-center px-3 py-1.5 text-xs bg-background border border-border rounded-full hover:bg-muted/50 hover:border-primary/30 transition-all duration-200 shadow-sm hover:shadow-md"
                    >
                      <span className="text-muted-foreground mr-1">🔍</span>
                      Track proposal status
                    </button>
                    <button
                      onClick={() => setConversationState({ message: "Show me IT department proposals" })}
                      className="inline-flex items-center px-3 py-1.5 text-xs bg-background border border-border rounded-full hover:bg-muted/50 hover:border-primary/30 transition-all duration-200 shadow-sm hover:shadow-md"
                    >
                      <span className="text-muted-foreground mr-1">🏢</span>
                      IT department proposals
                    </button>
                    <button
                      onClick={() => setConversationState({ message: "Generate proposal template" })}
                      className="inline-flex items-center px-3 py-1.5 text-xs bg-background border border-border rounded-full hover:bg-muted/50 hover:border-primary/30 transition-all duration-200 shadow-sm hover:shadow-md"
                    >
                      <span className="text-muted-foreground mr-1">📝</span>
                      Generate template
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Active Conversation */}
        {conversationState && (
          <div className="flex-1 overflow-hidden relative">

            <ChatProvider>
              <ProposalConversation
                onState={(state, id) => {
                  setConversationState(state);
                  if (id) setSessionId(id);

                  // Auto-switch to proposal details tab and set selected proposal
                  if (state?.show_proposal_details && state?.proposal_details) {
                    setSelectedProposal(state.proposal_details);
                    setActiveTab('details');
                    setShowInsights(true); // Ensure panel is visible
                  }
                }}
                onProposalSelect={(proposal) => {
                  setSelectedProposal(proposal);
                  setActiveTab('details');
                  setShowInsights(true); // Ensure panel is visible
                }}
                seedMessage={(() => {
                  // Handle specific actions with their appropriate messages
                  if (conversationState.action === 'analytics') {
                    return 'Show me analytics insights for my CapEx proposals';
                  }
                  if (conversationState.action === 'pending') {
                    return 'Show me pending CapEx proposals';
                  }
                  if (conversationState.action === 'approved') {
                    return 'Show me approved CapEx proposals';
                  }
                  if (conversationState.action === 'drafts') {
                    return 'Show me draft CapEx proposals';
                  }
                  if (conversationState.action === 'all') {
                    return 'Show me all CapEx proposals';
                  }
                  if (conversationState.action === 'roi') {
                    return 'Help me calculate ROI for a CapEx investment';
                  }
                  if (conversationState.action === 'analyze_proposal') {
                    return `Analyze proposal ${conversationState.selected_proposal_id}`;
                  }
                  // Pass through direct messages for proposal details
                  return conversationState.message || `/start_${conversationState.action || 'chat'}`;
                })()}
                initialSessionId={sessionId}
                selectedProposalId={conversationState?.selected_proposal_id}
                proposalData={conversationState?.proposal_data}
              />
            </ChatProvider>
          </div>
        )}
      </div>

      {/* Right Sidebar - Tabbed Panel - 30% width */}
      {showInsights && (
        <div className="w-[30%] min-w-[320px] max-w-[480px] border-l bg-muted/10 flex flex-col">
          {/* Tab Header */}
          <div className="bg-background border-b">
            <div className="flex items-center justify-between p-4 pb-0">
              <div className="flex gap-1">
                {/* Only show Proposal Details tab if there's an active conversation */}
                {conversationState && (
                  <button
                    onClick={() => setActiveTab('details')}
                    className={`px-3 py-2 text-sm font-medium transition-colors relative ${activeTab === 'details'
                      ? 'text-foreground'
                      : 'text-muted-foreground hover:text-foreground'
                      }`}
                  >
                    Proposal Details
                    {activeTab === 'details' && (
                      <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
                    )}
                    {selectedProposal && activeTab !== 'details' && (
                      <span className="ml-2 px-1.5 py-0.5 text-xs bg-primary/10 text-primary rounded-full">
                        1
                      </span>
                    )}
                  </button>
                )}
                <button
                  onClick={() => setActiveTab('insights')}
                  className={`px-3 py-2 text-sm font-medium transition-colors relative ${activeTab === 'insights'
                    ? 'text-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                    }`}
                >
                  Insights
                  {activeTab === 'insights' && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
                  )}
                </button>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowInsights(false)}
                className="h-6 w-6 p-0"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Tab Content */}
          <div className="flex-1 overflow-y-auto">
            {activeTab === 'details' && conversationState ? (
              <ProposalDetailsPanel proposal={selectedProposal} />
            ) : (
              <div className="p-4">
                <ProposalInsightsPanel
                  snapshot={conversationState}
                  sessionId={sessionId}
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Floating button to reopen insights */}
      {!showInsights && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowInsights(true)}
          className="fixed right-4 top-20 z-50"
        >
          <ChevronLeft className="h-4 w-4 mr-1" />
          Insights
        </Button>
      )}
    </div>
  );
}