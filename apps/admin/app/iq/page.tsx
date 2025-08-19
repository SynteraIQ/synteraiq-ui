'use client';

import React, { useState } from 'react';
import { IQConversation } from './components/IQConversation';
import { IQInsightsPanel } from './components/IQInsightsPanel';
import { 
  Button, 
  ChatProvider,
  Card
} from '@synteraiq/design-system';
import { 
  Sparkles,
  X,
  ChevronLeft,
  TrendingUp,
  DollarSign,
  Clock,
  CheckCircle,
  FolderOpen,
  FileSignature,
  Upload,
  BarChart3,
  Shield,
  FileText
} from 'lucide-react';

export default function IQDashboardPage() {
  const [conversationState, setConversationState] = useState<any>(null);
  const [sessionId, setSessionId] = useState<string>(`iq-dashboard:${crypto.randomUUID()}`);
  const [showInsights, setShowInsights] = useState(true);
  
  // Aggregated data from all IQ modules
  const overallMetrics = {
    totalProposals: 47,
    totalProjects: 23,
    totalAOPs: 5,
    pendingApprovals: 12,
    totalBudget: '₹12.5Cr',
    utilizationRate: 68,
    avgApprovalTime: 5.2,
    roiAchieved: 145
  };
  

  return (
    <div className="flex h-[calc(100vh-var(--header-h,64px))] bg-background">
      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Welcome Dashboard */}
        {!conversationState && (
          <div className="flex-1 overflow-hidden">
            <div className="h-full px-6 py-4 space-y-4">
              {/* Welcome Section */}
              <div className="flex items-center gap-3 mb-6">
                <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-br from-purple-500/20 to-purple-600/20 rounded-lg">
                  <Sparkles className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold">Intelligence Hub</h2>
                  <p className="text-sm text-muted-foreground">
                    Unified CapEx insights & analytics
                  </p>
                </div>
              </div>

              {/* Simplified Key Metrics */}
              <div className="grid grid-cols-4 gap-4 mb-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-foreground">{overallMetrics.totalBudget}</p>
                  <p className="text-xs text-muted-foreground">Total Budget</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-green-600">{overallMetrics.utilizationRate}%</p>
                  <p className="text-xs text-muted-foreground">Utilized</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-yellow-600">{overallMetrics.pendingApprovals}</p>
                  <p className="text-xs text-muted-foreground">Pending</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-purple-600">{overallMetrics.roiAchieved}%</p>
                  <p className="text-xs text-muted-foreground">ROI</p>
                </div>
              </div>
              
              {/* Weekly Trends - Right after metrics for better flow */}
              <div className="flex justify-center gap-8 py-3 mb-6 border-y border-border/50">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">This Week:</span>
                </div>
                <div className="flex items-center gap-1">
                  <TrendingUp className="h-3 w-3 text-green-500" />
                  <span className="text-sm font-medium">Proposals</span>
                  <span className="text-sm font-bold text-green-600">+12%</span>
                </div>
                <div className="flex items-center gap-1">
                  <TrendingUp className="h-3 w-3 text-green-500" />
                  <span className="text-sm font-medium">Approvals</span>
                  <span className="text-sm font-bold text-green-600">+8%</span>
                </div>
                <div className="flex items-center gap-1">
                  <TrendingUp className="h-3 w-3 text-yellow-500" />
                  <span className="text-sm font-medium">Budget</span>
                  <span className="text-sm font-bold text-yellow-600">+3%</span>
                </div>
                <div className="flex items-center gap-1">
                  <TrendingUp className="h-3 w-3 text-green-500" />
                  <span className="text-sm font-medium">ROI</span>
                  <span className="text-sm font-bold text-green-600">+15%</span>
                </div>
              </div>
              
              {/* IQ Modules - With proper IQ branding */}
              <div className="flex justify-center gap-6 mb-8">
                <button
                  onClick={() => window.location.href = '/finance/capex/refactored-proposal'}
                  className="flex flex-col items-center p-6 rounded-xl hover:bg-muted/50 transition-all hover:scale-105"
                >
                  <div className="p-3 bg-blue-100 dark:bg-blue-950/30 rounded-lg mb-3">
                    <FileSignature className="h-8 w-8 text-blue-600" />
                  </div>
                  <p className="font-semibold text-base">Proposal IQ</p>
                  <p className="text-sm text-muted-foreground">{overallMetrics.totalProposals} active</p>
                </button>
                
                <button
                  onClick={() => window.location.href = '/finance/capex/approvals'}
                  className="flex flex-col items-center p-6 rounded-xl hover:bg-muted/50 transition-all hover:scale-105"
                >
                  <div className="p-3 bg-green-100 dark:bg-green-950/30 rounded-lg mb-3">
                    <CheckCircle className="h-8 w-8 text-green-600" />
                  </div>
                  <p className="font-semibold text-base">Approvals IQ</p>
                  <p className="text-sm text-muted-foreground">{overallMetrics.pendingApprovals} pending</p>
                </button>
                
                <button
                  onClick={() => window.location.href = '/finance/capex/analytics'}
                  className="flex flex-col items-center p-6 rounded-xl hover:bg-muted/50 transition-all hover:scale-105"
                >
                  <div className="p-3 bg-blue-100 dark:bg-blue-950/30 rounded-lg mb-3">
                    <BarChart3 className="h-8 w-8 text-blue-600" />
                  </div>
                  <p className="font-semibold text-base">Analytics IQ</p>
                  <p className="text-sm text-muted-foreground">Deep insights</p>
                </button>
                
                <button
                  onClick={() => window.location.href = '/finance/capex/projects'}
                  className="flex flex-col items-center p-6 rounded-xl hover:bg-muted/50 transition-all hover:scale-105"
                >
                  <div className="p-3 bg-cyan-100 dark:bg-cyan-950/30 rounded-lg mb-3">
                    <FolderOpen className="h-8 w-8 text-cyan-600" />
                  </div>
                  <p className="font-semibold text-base">Projects IQ</p>
                  <p className="text-sm text-muted-foreground">{overallMetrics.totalProjects} active</p>
                </button>
                
                <button
                  onClick={() => window.location.href = '/finance/capex/aop'}
                  className="flex flex-col items-center p-6 rounded-xl hover:bg-muted/50 transition-all hover:scale-105"
                >
                  <div className="p-3 bg-purple-100 dark:bg-purple-950/30 rounded-lg mb-3">
                    <Upload className="h-8 w-8 text-purple-600" />
                  </div>
                  <p className="font-semibold text-base">AOP IQ</p>
                  <p className="text-sm text-muted-foreground">{overallMetrics.totalAOPs} loaded</p>
                </button>
                
                <button
                  onClick={() => window.location.href = '/finance/capex/rbac'}
                  className="flex flex-col items-center p-6 rounded-xl hover:bg-muted/50 transition-all hover:scale-105"
                >
                  <div className="p-3 bg-purple-100 dark:bg-purple-950/30 rounded-lg mb-3">
                    <Shield className="h-8 w-8 text-purple-600" />
                  </div>
                  <p className="font-semibold text-base">RBAC IQ</p>
                  <p className="text-sm text-muted-foreground">Access control</p>
                </button>
                
                <button
                  onClick={() => window.location.href = '/finance/capex/iowbs'}
                  className="flex flex-col items-center p-6 rounded-xl hover:bg-muted/50 transition-all hover:scale-105"
                >
                  <div className="p-3 bg-indigo-100 dark:bg-indigo-950/30 rounded-lg mb-3">
                    <FileText className="h-8 w-8 text-indigo-600" />
                  </div>
                  <p className="font-semibold text-base">IO/WBS IQ</p>
                  <p className="text-sm text-muted-foreground">Order creation</p>
                </button>
              </div>
              
              {/* Spacer to center content vertically */}
              <div className="flex-1"></div>
              
              {/* Quick Chat Bar */}
              <div className="border-t pt-3 mt-4">
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Ask about overall performance, budgets, or get recommendations..."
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
                      onClick={() => setConversationState({ message: "What's the overall budget utilization?" })}
                      className="inline-flex items-center px-3 py-1.5 text-xs bg-background border border-border rounded-full hover:bg-muted/50 hover:border-primary/30 transition-all duration-200 shadow-sm hover:shadow-md"
                    >
                      <span className="text-muted-foreground mr-1">💰</span>
                      Budget utilization
                    </button>
                    <button
                      onClick={() => setConversationState({ message: "Show pending approvals across all modules" })}
                      className="inline-flex items-center px-3 py-1.5 text-xs bg-background border border-border rounded-full hover:bg-muted/50 hover:border-primary/30 transition-all duration-200 shadow-sm hover:shadow-md"
                    >
                      <span className="text-muted-foreground mr-1">⏳</span>
                      Pending approvals
                    </button>
                    <button
                      onClick={() => setConversationState({ message: "What are the high-risk projects?" })}
                      className="inline-flex items-center px-3 py-1.5 text-xs bg-background border border-border rounded-full hover:bg-muted/50 hover:border-primary/30 transition-all duration-200 shadow-sm hover:shadow-md"
                    >
                      <span className="text-muted-foreground mr-1">⚠️</span>
                      Risk analysis
                    </button>
                    <button
                      onClick={() => setConversationState({ message: "Generate executive summary" })}
                      className="inline-flex items-center px-3 py-1.5 text-xs bg-background border border-border rounded-full hover:bg-muted/50 hover:border-primary/30 transition-all duration-200 shadow-sm hover:shadow-md"
                    >
                      <span className="text-muted-foreground mr-1">📊</span>
                      Executive summary
                    </button>
                    <button
                      onClick={() => setConversationState({ message: "Show ROI trends" })}
                      className="inline-flex items-center px-3 py-1.5 text-xs bg-background border border-border rounded-full hover:bg-muted/50 hover:border-primary/30 transition-all duration-200 shadow-sm hover:shadow-md"
                    >
                      <span className="text-muted-foreground mr-1">📈</span>
                      ROI trends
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
              <IQConversation
                onState={(state, id) => {
                  setConversationState(state);
                  if (id) setSessionId(id);
                }}
                seedMessage={conversationState.message || `/start_${conversationState.action || 'chat'}`}
                initialSessionId={sessionId}
              />
            </ChatProvider>
          </div>
        )}
      </div>

      {/* Right Sidebar - AI Insights */}
      {showInsights && (
        <div className="w-[30%] min-w-[320px] max-w-[480px] border-l bg-muted/10 flex flex-col">
          <div className="bg-background border-b">
            <div className="flex items-center justify-between p-4">
              <h3 className="text-sm font-medium flex items-center gap-2">
                <div className="flex items-center justify-center w-6 h-6 bg-gradient-to-br from-purple-500/20 to-purple-600/20 rounded">
                  <span className="text-xs">✨</span>
                </div>
                AI Intelligence
              </h3>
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
          
          <div className="flex-1 overflow-y-auto p-4">
            <IQInsightsPanel 
              snapshot={conversationState} 
              sessionId={sessionId}
              metrics={overallMetrics}
            />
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