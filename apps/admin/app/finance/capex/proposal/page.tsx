'use client';

import React, { useState } from 'react';
import ProposalConversation from './components/ProposalConversation';
import { ProposalInsightsPanel } from './components/ProposalInsightsPanel';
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
  FileSignature
} from 'lucide-react';

export default function ProposalAgentPage() {
  const [conversationState, setConversationState] = useState<any>(null);
  const [sessionId, setSessionId] = useState<string>(`capex-proposal:${crypto.randomUUID()}`);
  const [showInsights, setShowInsights] = useState(true); // Show by default

  return (
    <div className="flex h-[calc(100vh-var(--header-h,64px))] bg-background">
      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Welcome Message & Quick Actions */}
        {!conversationState && (
          <div className="flex-1 overflow-y-auto">
            <div className="max-w-3xl mx-auto p-6 space-y-6">
              {/* Welcome Section for Proposal IQ */}
              <div className="text-center py-6">
                <div className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-br from-blue-500/20 to-blue-600/20 rounded-full mb-3">
                  <FileSignature className="h-7 w-7 text-blue-600" />
                </div>
                <h2 className="text-xl font-bold mb-2">Proposal IQ</h2>
                <p className="text-sm text-muted-foreground">
                  AI-powered CapEx proposal management
                </p>
              </div>

              {/* Quick Actions - Enhanced */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 max-w-3xl mx-auto">
                <button
                  onClick={() => setConversationState({ action: 'create' })}
                  className="p-4 rounded-lg border border-border hover:border-primary/50 hover:bg-primary/5 transition-all group"
                >
                  <Plus className="h-5 w-5 text-primary mb-2 mx-auto" />
                  <p className="font-medium text-sm">Create New</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Start proposal</p>
                </button>

                <button
                  onClick={() => setConversationState({ action: 'pending' })}
                  className="p-4 rounded-lg border border-border hover:border-primary/50 hover:bg-primary/5 transition-all group"
                >
                  <Clock className="h-5 w-5 text-yellow-600 mb-2 mx-auto" />
                  <p className="font-medium text-sm">View Pending</p>
                  <p className="text-xs text-muted-foreground mt-0.5">In progress</p>
                </button>

                <button
                  onClick={() => setConversationState({ action: 'roi' })}
                  className="p-4 rounded-lg border border-border hover:border-primary/50 hover:bg-primary/5 transition-all group"
                >
                  <Calculator className="h-5 w-5 text-purple-600 mb-2 mx-auto" />
                  <p className="font-medium text-sm">ROI Estimator</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Calculate returns</p>
                </button>

                <button
                  onClick={() => {
                    // Redirect to regular chat for document generation
                    window.location.href = '/chat?prompt=' + encodeURIComponent('Help me generate CapEx proposal documents');
                  }}
                  className="p-4 rounded-lg border border-border hover:border-primary/50 hover:bg-primary/5 transition-all group"
                >
                  <FileText className="h-5 w-5 text-blue-600 mb-2 mx-auto" />
                  <p className="font-medium text-sm">Generate Docs</p>
                  <p className="text-xs text-muted-foreground mt-0.5">AI-powered</p>
                </button>

                <button
                  onClick={() => setConversationState({ 
                    action: 'analytics',
                    message: 'Show me analytics insights for my CapEx proposals'
                  })}
                  className="p-4 rounded-lg border border-border hover:border-primary/50 hover:bg-primary/5 transition-all group"
                >
                  <TrendingUp className="h-5 w-5 text-orange-600 mb-2 mx-auto" />
                  <p className="font-medium text-sm">Analytics</p>
                  <p className="text-xs text-muted-foreground mt-0.5">AI insights</p>
                </button>

                <button
                  onClick={() => setConversationState({ action: 'approved' })}
                  className="p-4 rounded-lg border border-border hover:border-primary/50 hover:bg-primary/5 transition-all group"
                >
                  <CheckCircle className="h-5 w-5 text-green-600 mb-2 mx-auto" />
                  <p className="font-medium text-sm">View Approved</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Completed</p>
                </button>

                <button
                  onClick={() => setConversationState({ action: 'all' })}
                  className="p-4 rounded-lg border border-border hover:border-primary/50 hover:bg-primary/5 transition-all group"
                >
                  <Eye className="h-5 w-5 text-indigo-600 mb-2 mx-auto" />
                  <p className="font-medium text-sm">View All</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Browse all</p>
                </button>
              </div>

              {/* Sample Messages */}
              <div className="border-t pt-5">
                <p className="text-xs text-muted-foreground mb-2 text-center">Try:</p>
                <div className="flex flex-wrap gap-2 justify-center">
                  <button
                    onClick={() => setConversationState({ message: "I need ₹50L for server upgrade" })}
                    className="px-3 py-1 text-xs bg-muted hover:bg-muted/80 rounded-full transition-all"
                  >
                    "₹50L for server upgrade"
                  </button>
                  <button
                    onClick={() => {
                      window.location.href = '/chat?prompt=' + encodeURIComponent('Generate proposal docs for IT infrastructure');
                    }}
                    className="px-3 py-1 text-xs bg-muted hover:bg-muted/80 rounded-full transition-all"
                  >
                    "Generate docs"
                  </button>
                  <button
                    onClick={() => setConversationState({ message: "Calculate ROI for ₹1Cr investment" })}
                    className="px-3 py-1 text-xs bg-muted hover:bg-muted/80 rounded-full transition-all"
                  >
                    "Calculate ROI"
                  </button>
                  <button
                    onClick={() => setConversationState({ message: "Show pending approvals" })}
                    className="px-3 py-1 text-xs bg-muted hover:bg-muted/80 rounded-full transition-all"
                  >
                    "Show pending"
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Active Conversation */}
        {conversationState && (
          <div className="flex-1 overflow-hidden">
            <ChatProvider>
              <ProposalConversation
                onState={(state, id) => {
                  setConversationState(state);
                  if (id) setSessionId(id);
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
                  if (conversationState.action === 'all') {
                    return 'Show me all CapEx proposals';
                  }
                  if (conversationState.action === 'roi') {
                    return 'Help me calculate ROI for a CapEx investment';
                  }
                  // Default behavior for create and other actions
                  return conversationState.message || `/start_${conversationState.action || 'chat'}`;
                })()}
                initialSessionId={sessionId}
              />
            </ChatProvider>
          </div>
        )}
      </div>

      {/* Right Sidebar - Insights Panel - 30% width */}
      {showInsights && (
        <div className="w-[30%] min-w-[320px] max-w-[480px] border-l bg-muted/10 overflow-y-auto">
          <div className="sticky top-0 bg-muted/10 p-4 pb-0 z-10">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-medium text-sm">Insights</h3>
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
          <div className="p-4 pt-0">
            <ProposalInsightsPanel 
              snapshot={conversationState} 
              sessionId={sessionId}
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