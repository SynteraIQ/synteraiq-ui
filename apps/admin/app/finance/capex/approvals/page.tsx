'use client';

import React, { useState } from 'react';
import { ApprovalsConversation } from './components/ApprovalsConversation';
import { ApprovalsInsightsPanel } from './components/ApprovalsInsightsPanel';
import { 
  Button, 
  ChatProvider
} from '@synteraiq/design-system';
import { 
  CheckCircle,
  X,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Check,
  Pause,
  Calendar,
  MessageSquare,
  DollarSign,
  TrendingUp,
  Clock,
  FileText,
  Target
} from 'lucide-react';

export default function ApprovalsIQPage() {
  const [conversationState, setConversationState] = useState<any>(null);
  const [sessionId, setSessionId] = useState<string>(`approvals:${crypto.randomUUID()}`);
  const [showInsights, setShowInsights] = useState(false);
  const [activeTab, setActiveTab] = useState<'workflow' | 'details'>('details');
  const [selectedApproval, setSelectedApproval] = useState<any>(null);
  const [dashboardFilter, setDashboardFilter] = useState({ status: 'pending', urgency: 'all', department: 'all' });
  
  // Mock approvals data with enhanced details
  const approvals = [
    {
      id: 'APR-001',
      proposal_id: 'PROP-047',
      proposal_name: 'Security Equipment Upgrade',
      amount: '₹35L',
      budget_requested: '₹35L',
      budget_available: '₹150L',
      status: 'pending',
      requester: 'John Doe',
      department: 'Security',
      submitted_date: '2024-01-10',
      days_pending: 5,
      current_approver: 'Rajesh Kumar',
      current_stage: 'Department Head',
      urgency: 'high',
      roi: '125%',
      payback_period: '18 months',
      project_duration: '3 months',
      benefits: 'Enhanced security infrastructure, 40% reduction in incidents',
      nfa_details: {
        reference: 'NFA/2024/SEC/001',
        category: 'Capital Expenditure',
        strategic_alignment: 'Security Enhancement Initiative',
        risk_assessment: 'Low',
        vendor_details: 'SecureTech Solutions Ltd.',
        contract_value: '₹35L',
        payment_terms: '30% advance, 70% on delivery'
      },
      workflow_steps: [
        { name: 'Requester', approver: 'John Doe', status: 'completed', date: '2024-01-10', comments: 'Urgent requirement for Q1' },
        { name: 'Department Head', approver: 'Rajesh Kumar', status: 'in_progress', date: null },
        { name: 'Finance Review', approver: 'Priya Sharma', status: 'pending', date: null },
        { name: 'CFO Approval', approver: 'Michael Chen', status: 'pending', date: null }
      ],
      questions: [],
      meeting_requests: []
    },
    {
      id: 'APR-002',
      proposal_id: 'PROP-045',
      proposal_name: 'Office Renovation Phase 2',
      amount: '₹50L',
      budget_requested: '₹50L',
      budget_available: '₹200L',
      status: 'pending',
      requester: 'Sarah Williams',
      department: 'Facilities',
      submitted_date: '2024-01-08',
      days_pending: 7,
      current_approver: 'Priya Sharma',
      current_stage: 'Finance Review',
      urgency: 'critical',
      roi: '85%',
      payback_period: '24 months',
      project_duration: '6 months',
      benefits: 'Improved workspace, 25% increase in employee satisfaction',
      nfa_details: {
        reference: 'NFA/2024/FAC/002',
        category: 'Infrastructure',
        strategic_alignment: 'Workplace Modernization',
        risk_assessment: 'Medium',
        vendor_details: 'BuildRight Contractors',
        contract_value: '₹50L',
        payment_terms: 'Milestone based'
      },
      workflow_steps: [
        { name: 'Requester', approver: 'Sarah Williams', status: 'completed', date: '2024-01-08', comments: 'Phase 2 of office modernization' },
        { name: 'Department Head', approver: 'David Brown', status: 'completed', date: '2024-01-09', comments: 'Approved with priority' },
        { name: 'Finance Review', approver: 'Priya Sharma', status: 'in_progress', date: null },
        { name: 'CFO Approval', approver: 'Michael Chen', status: 'pending', date: null }
      ],
      questions: [],
      meeting_requests: []
    },
    {
      id: 'APR-003',
      proposal_id: 'PROP-044',
      proposal_name: 'Cloud Infrastructure',
      amount: '₹75L',
      budget_requested: '₹75L',
      budget_available: '₹300L',
      status: 'on_hold',
      requester: 'Alex Johnson',
      department: 'IT',
      submitted_date: '2024-01-05',
      days_pending: 10,
      current_approver: 'Michael Chen',
      current_stage: 'CFO Approval',
      urgency: 'medium',
      roi: '180%',
      payback_period: '12 months',
      project_duration: '4 months',
      benefits: '50% reduction in infrastructure costs, improved scalability',
      hold_reason: 'Requires budget clarification',
      nfa_details: {
        reference: 'NFA/2024/IT/003',
        category: 'Technology Infrastructure',
        strategic_alignment: 'Digital Transformation',
        risk_assessment: 'Medium',
        vendor_details: 'AWS/Azure',
        contract_value: '₹75L',
        payment_terms: 'Monthly subscription'
      },
      workflow_steps: [
        { name: 'Requester', approver: 'Alex Johnson', status: 'completed', date: '2024-01-05', comments: 'Critical for scaling' },
        { name: 'Department Head', approver: 'Tom Wilson', status: 'completed', date: '2024-01-06', comments: 'Technically sound proposal' },
        { name: 'Finance Review', approver: 'Priya Sharma', status: 'completed', date: '2024-01-08', comments: 'ROI looks good' },
        { name: 'CFO Approval', approver: 'Michael Chen', status: 'on_hold', date: null, comments: 'Need clarification on multi-year costs' }
      ],
      questions: [
        { id: 'Q001', question: 'What are the multi-year TCO projections?', asked_by: 'Michael Chen', date: '2024-01-09', answer: null, status: 'pending' }
      ],
      meeting_requests: [
        { id: 'M001', requested_by: 'Michael Chen', date: '2024-01-09', purpose: 'Discuss budget allocation', status: 'scheduled', meeting_date: '2024-01-15' }
      ]
    },
    {
      id: 'APR-004',
      proposal_id: 'PROP-043',
      proposal_name: 'Marketing Campaign Q2',
      amount: '₹25L',
      status: 'approved',
      requester: 'Emily Davis',
      department: 'Marketing',
      submitted_date: '2024-01-03',
      days_pending: 0,
      current_approver: null,
      current_stage: 'Completed',
      urgency: 'low',
      workflow_steps: [
        { name: 'Requester', approver: 'Emily Davis', status: 'completed', date: '2024-01-03' },
        { name: 'Department Head', approver: 'Lisa Anderson', status: 'completed', date: '2024-01-04' },
        { name: 'Finance Review', approver: 'Priya Sharma', status: 'completed', date: '2024-01-05' },
        { name: 'CFO Approval', approver: 'Michael Chen', status: 'completed', date: '2024-01-06' }
      ]
    },
    {
      id: 'APR-005',
      proposal_id: 'PROP-042',
      proposal_name: 'Employee Training Program',
      amount: '₹15L',
      status: 'rejected',
      requester: 'Robert Miller',
      department: 'HR',
      submitted_date: '2024-01-02',
      days_pending: 0,
      current_approver: null,
      current_stage: 'Rejected at Finance',
      urgency: 'low',
      rejection_reason: 'Budget constraints for Q1',
      workflow_steps: [
        { name: 'Requester', approver: 'Robert Miller', status: 'completed', date: '2024-01-02' },
        { name: 'Department Head', approver: 'Nancy White', status: 'completed', date: '2024-01-03' },
        { name: 'Finance Review', approver: 'Priya Sharma', status: 'rejected', date: '2024-01-04', notes: 'Budget constraints for Q1' },
        { name: 'CFO Approval', approver: 'Michael Chen', status: 'pending', date: null }
      ]
    }
  ];
  
  // Calculate metrics
  const metrics = {
    total: approvals.length,
    pending: approvals.filter(a => a.status === 'pending').length,
    onHold: approvals.filter(a => a.status === 'on_hold').length,
    approved: approvals.filter(a => a.status === 'approved').length,
    rejected: approvals.filter(a => a.status === 'rejected').length,
    avgTAT: 5.2,
    criticalItems: approvals.filter(a => a.urgency === 'critical').length,
    bottleneck: 'Finance Review'
  };
  
  const filteredApprovals = approvals.filter(approval => {
    if (dashboardFilter.status !== 'all' && approval.status !== dashboardFilter.status) {
      return false;
    }
    if (dashboardFilter.urgency !== 'all' && approval.urgency !== dashboardFilter.urgency) {
      return false;
    }
    if (dashboardFilter.department !== 'all' && approval.department !== dashboardFilter.department) {
      return false;
    }
    return true;
  });
  

  return (
    <div className="flex h-[calc(100vh-var(--header-h,64px))] bg-background">
      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Welcome Dashboard */}
        {!conversationState && (
          <div className="flex-1 overflow-hidden">
            <div className="h-full px-6 py-4 space-y-4">
              {/* Welcome Section */}
              <div className="flex items-center gap-3 mb-4">
                <div className="flex items-center justify-center w-8 h-8 bg-gradient-to-br from-green-500/20 to-green-600/20 rounded-lg">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold">Approvals IQ</h2>
                  <p className="text-xs text-muted-foreground">
                    Intelligent approval workflow management • Showing pending approvals
                  </p>
                </div>
              </div>

              {/* Metrics Cards */}
              <div className="grid grid-cols-5 gap-2 mb-4">
                <div className="p-2 bg-blue-50 dark:bg-blue-950/30 rounded-lg border text-center">
                  <div className="text-lg font-semibold text-blue-600">{metrics.total}</div>
                  <div className="text-xs text-muted-foreground">Total</div>
                </div>
                <div className="p-2 bg-yellow-50 dark:bg-yellow-950/30 rounded-lg border text-center">
                  <div className="text-lg font-semibold text-yellow-600">{metrics.pending}</div>
                  <div className="text-xs text-muted-foreground">Pending</div>
                </div>
                <div className="p-2 bg-orange-50 dark:bg-orange-950/30 rounded-lg border text-center">
                  <div className="text-lg font-semibold text-orange-600">{metrics.onHold}</div>
                  <div className="text-xs text-muted-foreground">On Hold</div>
                </div>
                <div className="p-2 bg-green-50 dark:bg-green-950/30 rounded-lg border text-center">
                  <div className="text-lg font-semibold text-green-600">{metrics.approved}</div>
                  <div className="text-xs text-muted-foreground">Approved</div>
                </div>
                <div className="p-2 bg-red-50 dark:bg-red-950/30 rounded-lg border text-center">
                  <div className="text-lg font-semibold text-red-600">{metrics.rejected}</div>
                  <div className="text-xs text-muted-foreground">Rejected</div>
                </div>
              </div>
              
              {/* Alerts Bar */}
              {metrics.criticalItems > 0 && (
                <div className="flex items-center gap-2 p-2 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 rounded-lg">
                  <AlertCircle className="h-4 w-4 text-red-600" />
                  <span className="text-xs font-medium text-red-600">
                    {metrics.criticalItems} critical approval{metrics.criticalItems > 1 ? 's' : ''} pending action
                  </span>
                  <button 
                    onClick={() => setConversationState({ action: 'show_critical' })}
                    className="ml-auto text-xs text-red-600 hover:text-red-700 underline"
                  >
                    View now
                  </button>
                </div>
              )}
              
              {/* Approvals Table */}
              <div className="flex-1 flex flex-col min-h-0">
                <div className="flex justify-between items-center mb-3">
                  <h3 className="text-sm font-semibold">Pending Approval Requests</h3>
                  <div className="flex gap-2">
                    <select 
                      className="text-xs border rounded px-2 py-1 bg-background"
                      value={dashboardFilter.department}
                      onChange={(e) => setDashboardFilter(prev => ({ ...prev, department: e.target.value }))}
                    >
                      <option value="all">All Departments</option>
                      <option value="Security">Security</option>
                      <option value="Facilities">Facilities</option>
                      <option value="IT">IT</option>
                      <option value="Marketing">Marketing</option>
                      <option value="HR">HR</option>
                    </select>
                    
                    <select 
                      className="text-xs border rounded px-2 py-1 bg-background"
                      value={dashboardFilter.status}
                      onChange={(e) => setDashboardFilter(prev => ({ ...prev, status: e.target.value }))}
                    >
                      <option value="all">All Status</option>
                      <option value="pending">Pending</option>
                      <option value="on_hold">On Hold</option>
                      <option value="approved">Approved</option>
                      <option value="rejected">Rejected</option>
                    </select>
                    
                    <select 
                      className="text-xs border rounded px-2 py-1 bg-background"
                      value={dashboardFilter.urgency}
                      onChange={(e) => setDashboardFilter(prev => ({ ...prev, urgency: e.target.value }))}
                    >
                      <option value="all">All Urgency</option>
                      <option value="critical">Critical</option>
                      <option value="high">High</option>
                      <option value="medium">Medium</option>
                      <option value="low">Low</option>
                    </select>
                  </div>
                </div>
                
                <div className="flex-1 border rounded-lg overflow-hidden">
                  <div className="bg-muted/50 px-4 py-2 border-b">
                    <div className="grid grid-cols-10 gap-2 text-xs font-medium text-muted-foreground">
                      <span>ID</span>
                      <span className="col-span-2">Project Name</span>
                      <span>Department</span>
                      <span>Requested</span>
                      <span>Available</span>
                      <span>Status</span>
                      <span>Days</span>
                      <span>Stage</span>
                      <span>Actions</span>
                    </div>
                  </div>
                  <div className="divide-y max-h-96 overflow-y-auto">
                    {filteredApprovals.map((approval) => (
                      <div 
                        key={approval.id}
                        className="px-4 py-2 hover:bg-muted/30 cursor-pointer transition-colors"
                        onClick={() => {
                          setSelectedApproval(approval);
                          setActiveTab('workflow');
                          setShowInsights(true);
                          setConversationState({ 
                            message: `Analyze approval ${approval.id}`,
                            action: 'analyze_approval',
                            selected_approval_id: approval.id,
                            approval_data: approval
                          });
                        }}
                      >
                        <div className="grid grid-cols-10 gap-2 text-xs items-center">
                          <span className="font-medium">{approval.id}</span>
                          <div className="col-span-2">
                            <p className="font-medium truncate">{approval.proposal_name}</p>
                            <p className="text-muted-foreground">{approval.requester}</p>
                          </div>
                          <span>{approval.department}</span>
                          <span className="font-semibold">{approval.budget_requested || approval.amount}</span>
                          <span className="text-green-600">{approval.budget_available || '-'}</span>
                          <span className={`px-2 py-1 rounded-full text-center capitalize inline-block ${
                            approval.status === 'pending' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
                            approval.status === 'on_hold' ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400' :
                            approval.status === 'approved' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                            approval.status === 'rejected' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
                            'bg-gray-100 text-gray-700'
                          }`}>
                            {approval.status.replace('_', ' ')}
                          </span>
                          <span className={`font-medium ${
                            approval.days_pending > 7 ? 'text-red-600' :
                            approval.days_pending > 3 ? 'text-orange-600' :
                            approval.days_pending === 0 ? 'text-green-600' :
                            'text-yellow-600'
                          }`}>
                            {approval.days_pending > 0 ? `${approval.days_pending}d` : '-'}
                          </span>
                          <span className="text-muted-foreground truncate text-xs">
                            {approval.current_stage}
                          </span>
                          <div className="flex items-center justify-center">
                            <ChevronRight className="h-4 w-4 text-muted-foreground" />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className="mt-3 text-center">
                  <Button
                    size="sm"
                    onClick={() => setConversationState({ action: 'view_all' })}
                    className="bg-primary hover:bg-primary/90"
                  >
                    Analyze {filteredApprovals.length} Pending Approvals in Chat
                  </Button>
                </div>
              </div>
              
              {/* Quick Chat Bar */}
              <div className="border-t pt-3 mt-4">
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Ask about approvals, bottlenecks, or take bulk actions..."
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
                  <div className="text-xs text-muted-foreground mb-1">Try:</div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => setConversationState({ message: "Show pending approvals" })}
                      className="inline-flex items-center px-3 py-1.5 text-xs bg-background border border-border rounded-full hover:bg-muted/50 hover:border-primary/30 transition-all duration-200 shadow-sm hover:shadow-md"
                    >
                      <span className="text-muted-foreground mr-1">⏳</span>
                      Pending approvals
                    </button>
                    <button
                      onClick={() => setConversationState({ message: "What's the bottleneck?" })}
                      className="inline-flex items-center px-3 py-1.5 text-xs bg-background border border-border rounded-full hover:bg-muted/50 hover:border-primary/30 transition-all duration-200 shadow-sm hover:shadow-md"
                    >
                      <span className="text-muted-foreground mr-1">🚧</span>
                      Identify bottleneck
                    </button>
                    <button
                      onClick={() => setConversationState({ message: "Bulk approve all under ₹10L" })}
                      className="inline-flex items-center px-3 py-1.5 text-xs bg-background border border-border rounded-full hover:bg-muted/50 hover:border-primary/30 transition-all duration-200 shadow-sm hover:shadow-md"
                    >
                      <span className="text-muted-foreground mr-1">✅</span>
                      Bulk approve
                    </button>
                    <button
                      onClick={() => setConversationState({ message: "Show critical items" })}
                      className="inline-flex items-center px-3 py-1.5 text-xs bg-background border border-border rounded-full hover:bg-muted/50 hover:border-primary/30 transition-all duration-200 shadow-sm hover:shadow-md"
                    >
                      <span className="text-muted-foreground mr-1">🔴</span>
                      Critical items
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
              <ApprovalsConversation
                approvals={approvals}
                onState={(state, id) => {
                  setConversationState(state);
                  if (id) setSessionId(id);
                }}
                onApprovalSelect={(approval) => {
                  setSelectedApproval(approval);
                  setActiveTab('workflow');
                  setShowInsights(true);
                }}
                onBackToDashboard={() => {
                  setConversationState(null);
                  setSelectedApproval(null);
                }}
                seedMessage={conversationState.message || `/start_${conversationState.action || 'chat'}`}
                initialSessionId={sessionId}
                selectedApproval={conversationState?.approval_data}
              />
            </ChatProvider>
          </div>
        )}
      </div>

      {/* Right Sidebar - Tabbed Panel - Expanded for workflow and NFA focus */}
      {showInsights && (
        <div className="w-[50%] min-w-[420px] max-w-[600px] border-l bg-muted/10 flex flex-col">
          {/* Compact Approval Header */}
          {selectedApproval && (
            <div className="border-b border-border/30">
              <div className="p-3">
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <h2 className="text-base font-medium text-foreground truncate">{selectedApproval.proposal_name}</h2>
                    <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                      <span>{selectedApproval.proposal_id}</span>
                      <span>•</span>
                      <span>{selectedApproval.department}</span>
                      <span>•</span>
                      <span className="font-medium text-primary">{selectedApproval.amount}</span>
                    </div>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${
                    selectedApproval.status === 'pending' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
                    selectedApproval.status === 'on_hold' ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400' :
                    selectedApproval.status === 'approved' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                    selectedApproval.status === 'rejected' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
                    'bg-gray-100 text-gray-700'
                  }`}>
                    {selectedApproval.status.replace('_', ' ')}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Clean Tab Header */}
          <div className="border-b border-border/30 bg-background">
            <div className="flex items-center justify-between px-3 py-1.5">
              <div className="flex items-center">
                {/* Only show Workflow tab if there's an active conversation */}
                {conversationState && (
                  <button
                    onClick={() => setActiveTab('workflow')}
                    className={`px-3 py-2 text-sm font-medium transition-all duration-200 border-b-2 ${
                      activeTab === 'workflow' 
                        ? 'text-primary border-primary' 
                        : 'text-muted-foreground border-transparent hover:text-foreground hover:border-border'
                    }`}
                  >
                    <span className="flex items-center gap-1.5">
                      <CheckCircle className="h-3.5 w-3.5" />
                      Workflow
                    </span>
                  </button>
                )}
                
                <button
                  onClick={() => setActiveTab('details')}
                  className={`px-3 py-2 text-sm font-medium transition-all duration-200 border-b-2 ${
                    activeTab === 'details' 
                      ? 'text-primary border-primary' 
                      : 'text-muted-foreground border-transparent hover:text-foreground hover:border-border'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    {conversationState ? (
                      <>
                        <FileText className="h-3.5 w-3.5" />
                        Details
                      </>
                    ) : (
                      <>
                        <MessageSquare className="h-3.5 w-3.5" />
                        Insights
                      </>
                    )}
                  </span>
                </button>
              </div>
              
              <button
                onClick={() => setShowInsights(false)}
                className="h-6 w-6 p-0 text-muted-foreground hover:text-foreground rounded-full hover:bg-muted/50 transition-colors flex items-center justify-center"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Tab Content */}
          <div className="flex-1 overflow-y-auto">
            {activeTab === 'workflow' && conversationState ? (
              <div className="h-full overflow-y-auto">
                {/* Google Material Design Action Buttons */}
                {selectedApproval?.status === 'pending' && (
                  <div className="p-3 border-b border-border/30">
                    <div className="space-y-2.5">
                      {/* Primary Actions - Google Filled Style */}
                      <div className="flex gap-2">
                        <button className="flex-1 inline-flex items-center justify-center px-3 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-full transition-colors duration-200 shadow-sm hover:shadow-md active:scale-95">
                          <Check className="h-4 w-4 mr-1.5" />
                          Approve
                        </button>
                        
                        <button className="flex-1 inline-flex items-center justify-center px-3 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-full transition-colors duration-200 shadow-sm hover:shadow-md active:scale-95">
                          <X className="h-4 w-4 mr-1.5" />
                          Reject
                        </button>
                        
                        <button className="flex-1 inline-flex items-center justify-center px-3 py-2 bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium rounded-full transition-colors duration-200 shadow-sm hover:shadow-md active:scale-95">
                          <Pause className="h-4 w-4 mr-1.5" />
                          Hold
                        </button>
                      </div>
                      
                      {/* Secondary Actions - Google Outlined Style */}
                      <div className="flex gap-2">
                        <button className="flex-1 inline-flex items-center justify-center px-3 py-1.5 border border-border hover:bg-muted text-muted-foreground hover:text-foreground text-sm font-medium rounded-full transition-colors duration-200 active:scale-95">
                          <Calendar className="h-3.5 w-3.5 mr-1.5" />
                          Meeting
                        </button>
                        
                        <button className="flex-1 inline-flex items-center justify-center px-3 py-1.5 border border-border hover:bg-muted text-muted-foreground hover:text-foreground text-sm font-medium rounded-full transition-colors duration-200 active:scale-95">
                          <MessageSquare className="h-3.5 w-3.5 mr-1.5" />
                          Question
                        </button>
                      </div>
                    </div>
                  </div>
                )}
                
                {/* Workflow Steps */}
                <div className="p-4 space-y-4">
                  <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                    Approval Progress
                  </h4>
                  
                  <div className="space-y-3">
                    {(selectedApproval?.workflow_steps || []).map((step: any, idx: number) => (
                      <div key={idx} className="relative">
                        {/* Connection line */}
                        {idx < (selectedApproval?.workflow_steps || []).length - 1 && (
                          <div className={`absolute left-6 top-12 w-0.5 h-12 ${
                            step.status === 'completed' ? 'bg-green-300' : 'bg-gray-200'
                          }`} />
                        )}
                        
                        {/* Step Card */}
                        <div className={`p-4 border rounded-lg ${
                          step.status === 'in_progress' ? 'border-orange-300 bg-orange-50/50 dark:bg-orange-900/10' : 'border-gray-200'
                        }`}>
                          <div className="flex items-start gap-3">
                            <div className="mt-1">
                              {step.status === 'completed' && <CheckCircle className="h-4 w-4 text-green-600" />}
                              {step.status === 'in_progress' && <div className="h-4 w-4 rounded-full border-2 border-orange-600 bg-orange-600 animate-pulse" />}
                              {step.status === 'pending' && <div className="h-4 w-4 rounded-full border-2 border-gray-300" />}
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center justify-between">
                                <div>
                                  <p className="text-sm font-medium text-foreground">{step.name}</p>
                                  <p className="text-xs text-muted-foreground mt-0.5">{step.approver}</p>
                                </div>
                                {step.date && (
                                  <span className="text-xs text-muted-foreground">{step.date}</span>
                                )}
                              </div>
                              {step.comments && (
                                <div className="mt-2 p-2 bg-muted/50 rounded">
                                  <p className="text-xs italic">"{step.comments}"</p>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Questions & Meeting Requests */}
                  {(selectedApproval?.questions?.length > 0 || selectedApproval?.meeting_requests?.length > 0) && (
                    <div className="mt-6 space-y-4">
                      {selectedApproval?.questions?.length > 0 && (
                        <div className="p-4 border rounded-lg">
                          <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                            <MessageSquare className="h-4 w-4 text-primary" />
                            Questions & Answers
                          </h3>
                          <div className="space-y-3">
                            {selectedApproval.questions.map((q: any) => (
                              <div key={q.id} className="border-l-2 border-primary/30 pl-3">
                                <p className="text-sm font-medium">{q.question}</p>
                                <p className="text-xs text-muted-foreground mt-1">
                                  Asked by {q.asked_by} on {q.date}
                                </p>
                                {q.answer && (
                                  <div className="mt-2 p-2 bg-muted/50 rounded">
                                    <p className="text-sm">{q.answer}</p>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ) : activeTab === 'details' && selectedApproval ? (
              <div className="h-full overflow-y-auto p-4 space-y-4">
                {/* Key Metrics */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="p-4 text-center bg-gradient-to-br from-blue-50 to-blue-100/60 dark:from-blue-900/30 dark:to-blue-900/10 rounded-xl border border-blue-200/50 dark:border-blue-800/50 shadow-sm hover:shadow-md transition-all duration-200">
                    <DollarSign className="h-5 w-5 text-blue-600 mx-auto mb-2" />
                    <div className="text-base font-bold text-blue-700 dark:text-blue-400">{selectedApproval.amount}</div>
                    <div className="text-xs text-muted-foreground font-medium">Requested</div>
                  </div>
                  <div className="p-4 text-center bg-gradient-to-br from-green-50 to-green-100/60 dark:from-green-900/30 dark:to-green-900/10 rounded-xl border border-green-200/50 dark:border-green-800/50 shadow-sm hover:shadow-md transition-all duration-200">
                    <TrendingUp className="h-5 w-5 text-green-600 mx-auto mb-2" />
                    <div className="text-base font-bold text-green-700 dark:text-green-400">{selectedApproval.roi || '125%'}</div>
                    <div className="text-xs text-muted-foreground font-medium">ROI</div>
                  </div>
                  <div className="p-4 text-center bg-gradient-to-br from-purple-50 to-purple-100/60 dark:from-purple-900/30 dark:to-purple-900/10 rounded-xl border border-purple-200/50 dark:border-purple-800/50 shadow-sm hover:shadow-md transition-all duration-200">
                    <Clock className="h-5 w-5 text-purple-600 mx-auto mb-2" />
                    <div className="text-base font-bold text-purple-700 dark:text-purple-400">{selectedApproval.payback_period || '18 months'}</div>
                    <div className="text-xs text-muted-foreground font-medium">Payback</div>
                  </div>
                </div>

                {/* Project Overview */}
                <div className="p-4 border border-border/60 rounded-xl bg-gradient-to-br from-background to-muted/20 shadow-sm hover:shadow-md transition-all duration-200">
                  <h3 className="text-sm font-semibold mb-3 flex items-center gap-2 text-foreground">
                    <FileText className="h-4 w-4 text-primary" />
                    Project Overview
                  </h3>
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Requester</p>
                        <p className="text-sm">{selectedApproval.requester}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Department</p>
                        <p className="text-sm">{selectedApproval.department}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Project Duration</p>
                        <p className="text-sm">{selectedApproval.project_duration || '3 months'}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Current Stage</p>
                        <p className="text-sm">{selectedApproval.current_stage}</p>
                      </div>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Benefits</p>
                      <p className="text-sm">{selectedApproval.benefits || 'Enhanced infrastructure and operational efficiency'}</p>
                    </div>
                  </div>
                </div>

                {/* Financial Details */}
                <div className="p-4 border border-border/60 rounded-xl bg-gradient-to-br from-background to-muted/20 shadow-sm hover:shadow-md transition-all duration-200">
                  <h3 className="text-sm font-semibold mb-3 flex items-center gap-2 text-foreground">
                    <DollarSign className="h-4 w-4 text-primary" />
                    Financial Details
                  </h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-xs text-muted-foreground">Budget Requested</span>
                      <span className="text-sm font-semibold">{selectedApproval.budget_requested || selectedApproval.amount}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-xs text-muted-foreground">Budget Available</span>
                      <span className="text-sm font-semibold text-green-600">{selectedApproval.budget_available || '₹150L'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-xs text-muted-foreground">Contract Value</span>
                      <span className="text-sm">{selectedApproval.nfa_details?.contract_value || selectedApproval.amount}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-xs text-muted-foreground">Payment Terms</span>
                      <span className="text-sm">{selectedApproval.nfa_details?.payment_terms || '30% advance'}</span>
                    </div>
                  </div>
                </div>

                {/* Strategic Information */}
                <div className="p-4 border border-border/60 rounded-xl bg-gradient-to-br from-background to-muted/20 shadow-sm hover:shadow-md transition-all duration-200">
                  <h3 className="text-sm font-semibold mb-3 flex items-center gap-2 text-foreground">
                    <Target className="h-4 w-4 text-primary" />
                    Strategic Information
                  </h3>
                  <div className="space-y-3">
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Category</p>
                      <p className="text-sm">{selectedApproval.nfa_details?.category || 'Capital Expenditure'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Strategic Alignment</p>
                      <p className="text-sm">{selectedApproval.nfa_details?.strategic_alignment || 'Digital Transformation Initiative'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Risk Assessment</p>
                      <p className="text-sm">{selectedApproval.nfa_details?.risk_assessment || 'Low'}</p>
                    </div>
                    {selectedApproval.nfa_details?.vendor_details && (
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Vendor</p>
                        <p className="text-sm">{selectedApproval.nfa_details.vendor_details}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-4">
                <ApprovalsInsightsPanel 
                  snapshot={conversationState} 
                  sessionId={sessionId}
                  metrics={metrics}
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
          {selectedApproval ? 'Details' : 'Insights'}
        </Button>
      )}
    </div>
  );
}