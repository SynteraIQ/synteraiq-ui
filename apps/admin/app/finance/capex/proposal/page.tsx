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
  Eye,
  Plus,
  X,
  ChevronLeft,
  Calculator,
  FileText,
  TrendingUp,
  Clock,
  CheckCircle,
  FileSignature,
  Search
} from 'lucide-react';

export default function ProposalAgentPage() {
  const [conversationState, setConversationState] = useState<any>(null);
  const [sessionId, setSessionId] = useState<string>(`capex-proposal:${crypto.randomUUID()}`);
  const [showInsights, setShowInsights] = useState(true); // Show by default
  const [activeTab, setActiveTab] = useState<'details' | 'insights'>('insights'); // Start with insights
  const [selectedProposal, setSelectedProposal] = useState<any>(null);
  const [dashboardFilter, setDashboardFilter] = useState({ status: 'all', timeRange: 'last30', department: 'all' });
  const [searchQuery, setSearchQuery] = useState('');
  
  // Sample dashboard data with enhanced information - synced with chat API
  const dashboardProposals = [
    {
      id: 'prop-001',
      name: 'Security Equipment Upgrade',
      amount: '₹25L',
      status: 'pending',
      submissionDate: '2024-01-12',
      tatDays: 5,
      stagePendingDays: 3,
      currentStage: 'Dept Head',
      currentApprover: 'Rajesh Kumar',
      department: 'Security'
    },
    {
      id: 'prop-003',
      name: 'Office Renovation Phase 2',
      amount: '₹45L',
      status: 'pending',
      submissionDate: '2024-01-10',
      tatDays: 7,
      stagePendingDays: 5,
      currentStage: 'Finance',
      currentApprover: 'Priya Sharma',
      department: 'Facilities'
    },
    {
      id: 'prop-006',
      name: 'Server Infrastructure Upgrade',
      amount: '₹50L',
      status: 'approved',
      submissionDate: '2024-01-02',
      tatDays: 15,
      stagePendingDays: 0,
      currentStage: 'Complete',
      currentApprover: null,
      department: 'IT Infrastructure'
    },
    {
      id: 'prop-draft-001',
      name: 'Network Security Enhancement',
      amount: '₹35L',
      status: 'draft',
      submissionDate: '2024-01-16',
      tatDays: 1,
      stagePendingDays: 1,
      currentStage: 'Draft',
      currentApprover: 'Self',
      department: 'Security'
    }
  ];
  
  // Get unique departments for filter options
  const departments = Array.from(new Set(dashboardProposals.map(p => p.department).filter(Boolean)));
  
  const filteredProposals = dashboardProposals.filter(proposal => {
    if (dashboardFilter.status !== 'all' && proposal.status !== dashboardFilter.status) {
      return false;
    }
    
    if (dashboardFilter.department !== 'all' && proposal.department !== dashboardFilter.department) {
      return false;
    }
    
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      return (
        proposal.id.toLowerCase().includes(query) ||
        proposal.name.toLowerCase().includes(query) ||
        proposal.currentApprover?.toLowerCase().includes(query) ||
        proposal.department?.toLowerCase().includes(query)
      );
    }
    
    // Add time range filtering logic here if needed
    return true;
  });
  
  const handleProposalClick = (proposal: any) => {
    // Create proposal with steps_completed for details panel
    const proposalWithSteps = {
      ...proposal,
      proposal_no: proposal.id, // Map id to proposal_no for compatibility
      submitted_date: proposal.submissionDate,
      steps_completed: [
        { step: 'Proposal Created', status: 'completed', timestamp: proposal.submissionDate || 'Recently' },
        { step: 'Documents Uploaded', status: 'completed', timestamp: proposal.submissionDate || 'Recently' },
        { step: 'Submitted for Review', status: proposal.status === 'draft' ? 'pending' : 'completed', timestamp: proposal.status === 'draft' ? 'Not submitted' : proposal.submissionDate || 'Recently' },
        { step: 'Department Head Approval', status: proposal.status === 'approved' ? 'completed' : proposal.status === 'draft' ? 'pending' : 'in_progress', timestamp: 'Pending', approver: proposal.currentApprover || 'Rajesh Kumar' },
        { step: 'Finance Review', status: proposal.status === 'approved' ? 'completed' : 'pending', approver: 'Priya Sharma' },
        { step: 'Final Approval', status: proposal.status === 'approved' ? 'completed' : 'pending', approver: 'CFO' }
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
  
  const handleSubmitDraft = (proposal: any, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent row click
    setConversationState({ 
      message: `Submit draft proposal ${proposal.id} for approval`,
      action: 'submit_draft',
      proposal_id: proposal.id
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

              {/* Quick Actions - Compact Grid */}
              <div className="grid grid-cols-4 gap-2 mb-4">
                <button
                  onClick={() => setConversationState({ action: 'create' })}
                  className="p-3 rounded-lg border border-border hover:border-primary/50 hover:bg-primary/5 transition-all group"
                >
                  <Plus className="h-4 w-4 text-primary mb-1 mx-auto" />
                  <p className="font-medium text-xs">Create New</p>
                </button>

                <button
                  onClick={() => setConversationState({ action: 'pending' })}
                  className="p-3 rounded-lg border border-border hover:border-primary/50 hover:bg-primary/5 transition-all group"
                >
                  <Clock className="h-4 w-4 text-yellow-600 mb-1 mx-auto" />
                  <p className="font-medium text-xs">Pending</p>
                </button>

                <button
                  onClick={() => setConversationState({ action: 'approved' })}
                  className="p-3 rounded-lg border border-border hover:border-primary/50 hover:bg-primary/5 transition-all group"
                >
                  <CheckCircle className="h-4 w-4 text-green-600 mb-1 mx-auto" />
                  <p className="font-medium text-xs">Approved</p>
                </button>

                <button
                  onClick={() => setConversationState({ action: 'drafts' })}
                  className="p-3 rounded-lg border border-border hover:border-primary/50 hover:bg-primary/5 transition-all group"
                >
                  <FileText className="h-4 w-4 text-gray-600 mb-1 mx-auto" />
                  <p className="font-medium text-xs">Drafts</p>
                </button>

                <button
                  onClick={() => setConversationState({ action: 'roi' })}
                  className="p-3 rounded-lg border border-border hover:border-primary/50 hover:bg-primary/5 transition-all group"
                >
                  <Calculator className="h-4 w-4 text-purple-600 mb-1 mx-auto" />
                  <p className="font-medium text-xs">ROI Calculator</p>
                </button>

                <button
                  onClick={() => setConversationState({ 
                    action: 'analytics',
                    message: 'Show me analytics insights for my CapEx proposals'
                  })}
                  className="p-3 rounded-lg border border-border hover:border-primary/50 hover:bg-primary/5 transition-all group"
                >
                  <TrendingUp className="h-4 w-4 text-orange-600 mb-1 mx-auto" />
                  <p className="font-medium text-xs">Analytics</p>
                </button>

                <button
                  onClick={() => {
                    // Redirect to regular chat for document generation
                    window.location.href = '/chat?prompt=' + encodeURIComponent('Help me generate CapEx proposal documents');
                  }}
                  className="p-3 rounded-lg border border-border hover:border-primary/50 hover:bg-primary/5 transition-all group"
                >
                  <FileText className="h-4 w-4 text-blue-600 mb-1 mx-auto" />
                  <p className="font-medium text-xs">Generate Docs</p>
                </button>

                <button
                  onClick={() => setConversationState({ action: 'all' })}
                  className="p-3 rounded-lg border border-border hover:border-primary/50 hover:bg-primary/5 transition-all group"
                >
                  <Eye className="h-4 w-4 text-indigo-600 mb-1 mx-auto" />
                  <p className="font-medium text-xs">View All</p>
                </button>
              </div>

              {/* Proposals Overview Cards */}
              <div className="grid grid-cols-4 gap-2 mb-4">
                <div className="p-2 bg-blue-50 dark:bg-blue-950/30 rounded-lg border">
                  <div className="text-lg font-semibold text-blue-600">{dashboardProposals.length}</div>
                  <div className="text-xs text-muted-foreground">Total Proposals</div>
                </div>
                <div className="p-2 bg-yellow-50 dark:bg-yellow-950/30 rounded-lg border">
                  <div className="text-lg font-semibold text-yellow-600">{dashboardProposals.filter(p => p.status === 'pending').length}</div>
                  <div className="text-xs text-muted-foreground">Pending Review</div>
                </div>
                <div className="p-2 bg-green-50 dark:bg-green-950/30 rounded-lg border">
                  <div className="text-lg font-semibold text-green-600">{dashboardProposals.filter(p => p.status === 'approved').length}</div>
                  <div className="text-xs text-muted-foreground">Approved</div>
                </div>
                <div className="p-2 bg-gray-50 dark:bg-gray-950/30 rounded-lg border">
                  <div className="text-lg font-semibold text-gray-600">{dashboardProposals.filter(p => p.status === 'draft').length}</div>
                  <div className="text-xs text-muted-foreground">Drafts</div>
                </div>
              </div>
              
              {/* Proposals Dashboard */}
              <div className="flex-1 flex flex-col min-h-0">
                <div className="flex justify-between items-center mb-3">
                  <h3 className="text-lg font-semibold">Recent Proposals</h3>
                  <div className="flex gap-2">
                    {/* Search Input */}
                    <div className="relative">
                      <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 text-muted-foreground" />
                      <input
                        type="text"
                        placeholder="Search proposals..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="text-xs border rounded pl-7 pr-3 py-1 bg-background focus:outline-none focus:ring-1 focus:ring-primary/20 w-40"
                      />
                      {searchQuery && (
                        <button
                          onClick={() => setSearchQuery('')}
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground text-xs"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                    
                    <select 
                      className="text-xs border rounded px-2 py-1 bg-background"
                      value={dashboardFilter.department}
                      onChange={(e) => setDashboardFilter(prev => ({ ...prev, department: e.target.value }))}
                    >
                      <option value="all">All Departments</option>
                      {departments.map(dept => (
                        <option key={dept} value={dept}>{dept}</option>
                      ))}
                    </select>
                    
                    <select 
                      className="text-xs border rounded px-2 py-1 bg-background"
                      value={dashboardFilter.status}
                      onChange={(e) => setDashboardFilter(prev => ({ ...prev, status: e.target.value }))}
                    >
                      <option value="all">All Status</option>
                      <option value="draft">Draft</option>
                      <option value="pending">Pending</option>
                      <option value="approved">Approved</option>
                    </select>
                    
                    <select 
                      className="text-xs border rounded px-2 py-1 bg-background"
                      value={dashboardFilter.timeRange}
                      onChange={(e) => setDashboardFilter(prev => ({ ...prev, timeRange: e.target.value }))}
                    >
                      <option value="last30">Last 30 days</option>
                      <option value="last7">Last 7 days</option>
                      <option value="quarter">Last quarter</option>
                      <option value="all">All time</option>
                    </select>
                  </div>
                </div>
                
                {/* Proposals Table */}
                <div className="flex-1 border rounded-lg overflow-hidden">
                  <div className="bg-muted/50 px-4 py-2 border-b">
                    <div className="grid grid-cols-7 gap-3 text-xs font-medium text-muted-foreground">
                      <span>Proposal ID</span>
                      <span>Project Name</span>
                      <span>Amount</span>
                      <span>Status</span>
                      <span>TAT (Days)</span>
                      <span>Stage Pending</span>
                      <span>Current Stage</span>
                    </div>
                  </div>
                  <div className="divide-y">
                    {filteredProposals.map((proposal) => (
                      <div 
                        key={proposal.id}
                        className="px-4 py-2 hover:bg-muted/30 cursor-pointer transition-colors relative group"
                        onClick={() => handleProposalClick(proposal)}
                      >
                        <div className="grid grid-cols-7 gap-3 text-xs">
                          <span className="font-medium">{proposal.id}</span>
                          <span className="truncate">{proposal.name}</span>
                          <span className="font-medium">{proposal.amount}</span>
                          <span className={`px-2 py-1 rounded-full text-center capitalize ${
                            proposal.status === 'pending' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
                            proposal.status === 'approved' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                            proposal.status === 'draft' ? 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400' :
                            'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                          }`}>
                            {proposal.status}
                          </span>
                          <span>{proposal.tatDays} days</span>
                          <span className={`font-medium ${
                            proposal.stagePendingDays > 7 ? 'text-red-600' :
                            proposal.stagePendingDays > 3 ? 'text-orange-600' :
                            proposal.stagePendingDays === 0 ? 'text-green-600' :
                            'text-yellow-600'
                          }`}>
                            {proposal.stagePendingDays === 0 ? 'Complete' : `${proposal.stagePendingDays} days`}
                          </span>
                          <span className="text-muted-foreground">{proposal.currentStage}</span>
                        </div>
                        
                        {/* Submit for Approval button for drafts */}
                        {proposal.status === 'draft' && (
                          <div className="absolute right-3 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={(e) => handleSubmitDraft(proposal, e)}
                              className="inline-flex items-center px-2 py-1 text-xs bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors shadow-sm"
                            >
                              <span className="mr-1">📤</span>
                              Submit for Approval
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                    {filteredProposals.length === 0 && (
                      <div className="px-4 py-8 text-center text-muted-foreground">
                        <p className="text-sm">No proposals found for the selected filters</p>
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="mt-3 text-center">
                  <button
                    onClick={() => setConversationState({ action: 'all' })}
                    className="text-xs text-primary hover:underline"
                  >
                    View all proposals →
                  </button>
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
                    className={`px-3 py-2 text-sm font-medium transition-colors relative ${
                      activeTab === 'details' 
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
                  className={`px-3 py-2 text-sm font-medium transition-colors relative ${
                    activeTab === 'insights' 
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