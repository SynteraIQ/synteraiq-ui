'use client';

import React, { useState } from 'react';
import AopConversation from './components/AopConversation';
import { AopInsightsPanel } from './components/AopInsightsPanel';
import { AopDetailsPanel } from './components/AopDetailsPanel';
import { 
  Button, 
  ChatProvider,
  ActionSuggestions
} from '@synteraiq/design-system';
import { 
  Upload,
  Plus,
  X,
  ChevronLeft,
  FileSpreadsheet,
  TrendingUp,
  Clock,
  CheckCircle,
  FileText,
  Search,
  Calendar,
  BarChart3
} from 'lucide-react';

export default function AopAgentPage() {
  const [conversationState, setConversationState] = useState<any>(null);
  const [sessionId, setSessionId] = useState<string>(`aop:${crypto.randomUUID()}`);
  const [showInsights, setShowInsights] = useState(true);
  const [activeTab, setActiveTab] = useState<'details' | 'insights'>('insights');
  const [selectedAop, setSelectedAop] = useState<any>(null);
  const [dashboardFilter, setDashboardFilter] = useState({ status: 'all', timeRange: 'last30', department: 'all' });
  const [searchQuery, setSearchQuery] = useState('');
  
  // Sample AOP dashboard data
  const dashboardAops = [
    {
      id: 'AOP-2025-001',
      name: 'IT Infrastructure Budget',
      amount: '₹2.5Cr',
      status: 'pending',
      submissionDate: '2024-01-15',
      department: 'IT',
      quarters: ['Q1: ₹50L', 'Q2: ₹75L', 'Q3: ₹60L', 'Q4: ₹65L'],
      progress: 45
    },
    {
      id: 'AOP-2025-002',
      name: 'Security Operations',
      amount: '₹1.8Cr',
      status: 'approved',
      submissionDate: '2024-01-10',
      department: 'Security',
      quarters: ['Q1: ₹40L', 'Q2: ₹50L', 'Q3: ₹45L', 'Q4: ₹45L'],
      progress: 100
    },
    {
      id: 'AOP-2025-003',
      name: 'Facilities Management',
      amount: '₹3.2Cr',
      status: 'draft',
      submissionDate: '2024-01-18',
      department: 'Facilities',
      quarters: ['Q1: ₹80L', 'Q2: ₹80L', 'Q3: ₹80L', 'Q4: ₹80L'],
      progress: 0
    }
  ];
  
  const departments = Array.from(new Set(dashboardAops.map(a => a.department).filter(Boolean)));
  
  const filteredAops = dashboardAops.filter(aop => {
    if (dashboardFilter.status !== 'all' && aop.status !== dashboardFilter.status) {
      return false;
    }
    
    if (dashboardFilter.department !== 'all' && aop.department !== dashboardFilter.department) {
      return false;
    }
    
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      return (
        aop.id.toLowerCase().includes(query) ||
        aop.name.toLowerCase().includes(query) ||
        aop.department?.toLowerCase().includes(query)
      );
    }
    
    return true;
  });
  
  const handleAopClick = (aop: any) => {
    const aopWithDetails = {
      ...aop,
      projects: [
        { name: 'Infrastructure Upgrade', amount: '₹50L', status: 'active' },
        { name: 'Cloud Migration', amount: '₹75L', status: 'planned' },
        { name: 'Security Enhancement', amount: '₹35L', status: 'completed' }
      ],
      workflow_steps: [
        { step: 'AOP Created', status: 'completed', timestamp: aop.submissionDate },
        { step: 'Department Review', status: aop.status === 'draft' ? 'pending' : 'completed' },
        { step: 'Finance Validation', status: aop.status === 'approved' ? 'completed' : 'pending' },
        { step: 'Final Approval', status: aop.status === 'approved' ? 'completed' : 'pending' }
      ]
    };
    
    setSelectedAop(aopWithDetails);
    setActiveTab('details');
    setShowInsights(true);
    setConversationState({ 
      message: `Show details for AOP ${aop.id}`,
      action: 'view_detail', 
      aop_id: aop.id 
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
              {/* Welcome Section for AOP IQ */}
              <div className="flex items-center gap-3 mb-4">
                <div className="flex items-center justify-center w-8 h-8 bg-gradient-to-br from-purple-500/20 to-purple-600/20 rounded-lg">
                  <FileSpreadsheet className="h-4 w-4 text-purple-600" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold">AOP IQ</h2>
                  <p className="text-xs text-muted-foreground">
                    AI-powered Annual Operating Plan management
                  </p>
                </div>
              </div>

              {/* Quick Actions - Compact Grid */}
              <div className="grid grid-cols-4 gap-2 mb-4">
                <button
                  onClick={() => setConversationState({ action: 'upload' })}
                  className="p-3 rounded-lg border border-border hover:border-primary/50 hover:bg-primary/5 transition-all group"
                >
                  <Upload className="h-4 w-4 text-primary mb-1 mx-auto" />
                  <p className="font-medium text-xs">Upload AOP</p>
                </button>

                <button
                  onClick={() => setConversationState({ action: 'create' })}
                  className="p-3 rounded-lg border border-border hover:border-primary/50 hover:bg-primary/5 transition-all group"
                >
                  <Plus className="h-4 w-4 text-green-600 mb-1 mx-auto" />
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
                  onClick={() => setConversationState({ action: 'analytics' })}
                  className="p-3 rounded-lg border border-border hover:border-primary/50 hover:bg-primary/5 transition-all group"
                >
                  <BarChart3 className="h-4 w-4 text-purple-600 mb-1 mx-auto" />
                  <p className="font-medium text-xs">Analytics</p>
                </button>

                <button
                  onClick={() => setConversationState({ action: 'quarterly' })}
                  className="p-3 rounded-lg border border-border hover:border-primary/50 hover:bg-primary/5 transition-all group"
                >
                  <Calendar className="h-4 w-4 text-blue-600 mb-1 mx-auto" />
                  <p className="font-medium text-xs">Quarterly View</p>
                </button>

                <button
                  onClick={() => setConversationState({ action: 'comparison' })}
                  className="p-3 rounded-lg border border-border hover:border-primary/50 hover:bg-primary/5 transition-all group"
                >
                  <TrendingUp className="h-4 w-4 text-orange-600 mb-1 mx-auto" />
                  <p className="font-medium text-xs">YoY Compare</p>
                </button>

                <button
                  onClick={() => setConversationState({ action: 'all' })}
                  className="p-3 rounded-lg border border-border hover:border-primary/50 hover:bg-primary/5 transition-all group"
                >
                  <FileText className="h-4 w-4 text-indigo-600 mb-1 mx-auto" />
                  <p className="font-medium text-xs">View All</p>
                </button>
              </div>

              {/* AOP Overview Cards */}
              <div className="grid grid-cols-4 gap-2 mb-4">
                <div className="p-2 bg-purple-50 dark:bg-purple-950/30 rounded-lg border">
                  <div className="text-lg font-semibold text-purple-600">₹7.5Cr</div>
                  <div className="text-xs text-muted-foreground">Total Budget</div>
                </div>
                <div className="p-2 bg-yellow-50 dark:bg-yellow-950/30 rounded-lg border">
                  <div className="text-lg font-semibold text-yellow-600">{dashboardAops.filter(a => a.status === 'pending').length}</div>
                  <div className="text-xs text-muted-foreground">Pending Review</div>
                </div>
                <div className="p-2 bg-green-50 dark:bg-green-950/30 rounded-lg border">
                  <div className="text-lg font-semibold text-green-600">{dashboardAops.filter(a => a.status === 'approved').length}</div>
                  <div className="text-xs text-muted-foreground">Approved</div>
                </div>
                <div className="p-2 bg-blue-50 dark:bg-blue-950/30 rounded-lg border">
                  <div className="text-lg font-semibold text-blue-600">12</div>
                  <div className="text-xs text-muted-foreground">Departments</div>
                </div>
              </div>
              
              {/* AOP Dashboard */}
              <div className="flex-1 flex flex-col min-h-0">
                <div className="flex justify-between items-center mb-3">
                  <h3 className="text-lg font-semibold">Recent AOPs</h3>
                  <div className="flex gap-2">
                    {/* Search Input */}
                    <div className="relative">
                      <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 text-muted-foreground" />
                      <input
                        type="text"
                        placeholder="Search AOPs..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="text-xs border rounded pl-7 pr-3 py-1 bg-background focus:outline-none focus:ring-1 focus:ring-primary/20 w-40"
                      />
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
                  </div>
                </div>
                
                {/* AOP Table */}
                <div className="flex-1 border rounded-lg overflow-hidden">
                  <div className="bg-muted/50 px-4 py-2 border-b">
                    <div className="grid grid-cols-6 gap-3 text-xs font-medium text-muted-foreground">
                      <span>AOP ID</span>
                      <span>Budget Name</span>
                      <span>Total Amount</span>
                      <span>Department</span>
                      <span>Progress</span>
                      <span>Status</span>
                    </div>
                  </div>
                  <div className="divide-y">
                    {filteredAops.map((aop) => (
                      <div 
                        key={aop.id}
                        className="px-4 py-2 hover:bg-muted/30 cursor-pointer transition-colors"
                        onClick={() => handleAopClick(aop)}
                      >
                        <div className="grid grid-cols-6 gap-3 text-xs">
                          <span className="font-medium">{aop.id}</span>
                          <span className="truncate">{aop.name}</span>
                          <span className="font-medium">{aop.amount}</span>
                          <span>{aop.department}</span>
                          <div className="flex items-center gap-1">
                            <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                              <div 
                                className={`h-full transition-all ${
                                  aop.progress >= 75 ? 'bg-green-500' :
                                  aop.progress >= 50 ? 'bg-yellow-500' :
                                  aop.progress >= 25 ? 'bg-blue-500' :
                                  'bg-gray-400'
                                }`}
                                style={{ width: `${aop.progress}%` }}
                              />
                            </div>
                            <span className="text-xs text-muted-foreground">{aop.progress}%</span>
                          </div>
                          <span className={`px-2 py-1 rounded-full text-center capitalize ${
                            aop.status === 'pending' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
                            aop.status === 'approved' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                            aop.status === 'draft' ? 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400' :
                            'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                          }`}>
                            {aop.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              
              {/* Quick Chat Bar */}
              <div className="border-t pt-3 mt-4">
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Ask about AOPs, upload files, or get budget insights..."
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
                
                {/* Google Chat-style suggestions */}
                <div className="mt-3">
                  <ActionSuggestions 
                    title="Try asking:"
                    suggestions={[
                      {
                        id: 'upload-excel',
                        label: 'Upload AOP Excel file',
                        icon: '📊',
                        action: () => setConversationState({ message: "I want to upload an AOP Excel file" }),
                        variant: 'primary'
                      },
                      {
                        id: 'quarterly-breakdown',
                        label: 'Show quarterly breakdown',
                        icon: '📅',
                        action: () => setConversationState({ message: "Show me quarterly budget breakdown" }),
                        variant: 'default'
                      },
                      {
                        id: 'compare-yoy',
                        label: 'Compare with last year',
                        icon: '📈',
                        action: () => setConversationState({ message: "Compare this year's AOP with last year" }),
                        variant: 'default'
                      },
                      {
                        id: 'department-budgets',
                        label: 'Department budgets',
                        icon: '🏢',
                        action: () => setConversationState({ message: "Show me IT department budget allocation" }),
                        variant: 'default'
                      },
                      {
                        id: 'pending-approvals',
                        label: 'Pending AOP approvals',
                        icon: '⏳',
                        action: () => setConversationState({ message: "Show pending AOP approvals" }),
                        variant: 'secondary'
                      }
                    ]}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Active Conversation */}
        {conversationState && (
          <div className="flex-1 overflow-hidden relative">
            <ChatProvider>
              <AopConversation
                onState={(state, id) => {
                  setConversationState(state);
                  if (id) setSessionId(id);
                  
                  // Auto-switch to AOP details tab
                  if (state?.show_aop_details && state?.aop_details) {
                    setSelectedAop(state.aop_details);
                    setActiveTab('details');
                    setShowInsights(true);
                  }
                }}
                onAopSelect={(aop) => {
                  setSelectedAop(aop);
                  setActiveTab('details');
                  setShowInsights(true);
                }}
                seedMessage={(() => {
                  if (conversationState.action === 'upload') {
                    return 'I want to upload an AOP Excel file';
                  }
                  if (conversationState.action === 'pending') {
                    return 'Show me pending AOP reviews';
                  }
                  if (conversationState.action === 'approved') {
                    return 'Show me approved AOPs';
                  }
                  if (conversationState.action === 'analytics') {
                    return 'Show me AOP analytics and insights';
                  }
                  if (conversationState.action === 'quarterly') {
                    return 'Show quarterly budget breakdown';
                  }
                  if (conversationState.action === 'comparison') {
                    return 'Compare this year AOP with last year';
                  }
                  return conversationState.message || `/start_${conversationState.action || 'chat'}`;
                })()}
                initialSessionId={sessionId}
              />
            </ChatProvider>
          </div>
        )}
      </div>

      {/* Right Sidebar - Tabbed Panel */}
      {showInsights && (
        <div className="w-[30%] min-w-[320px] max-w-[480px] border-l bg-muted/10 flex flex-col">
          <div className="bg-background border-b">
            <div className="flex items-center justify-between p-4 pb-0">
              <div className="flex gap-1">
                {conversationState && (
                  <button
                    onClick={() => setActiveTab('details')}
                    className={`px-3 py-2 text-sm font-medium transition-colors relative ${
                      activeTab === 'details' 
                        ? 'text-foreground' 
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    AOP Details
                    {activeTab === 'details' && (
                      <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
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
          
          <div className="flex-1 overflow-y-auto">
            {activeTab === 'details' && conversationState ? (
              <AopDetailsPanel aop={selectedAop} />
            ) : (
              <div className="p-4">
                <AopInsightsPanel 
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