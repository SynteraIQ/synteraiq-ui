'use client';

import React, { useState } from 'react';
import ProposalConversation from './components/ProposalConversation';
import { ProposalInsightsPanel } from './components/ProposalInsightsPanel';
import { Button, ChatProvider } from '@synteraiq/design-system';
import { 
  Sparkles,
  TrendingUp,
  FileText,
  Calculator,
  Eye,
  Plus,
  Search,
  BarChart3,
  FileSignature,
  Settings
} from 'lucide-react';

export default function ProposalAgentPage() {
  const [conversationState, setConversationState] = useState<any>(null);
  const [sessionId, setSessionId] = useState<string>(`capex:${crypto.randomUUID()}`);
  const [showInsights, setShowInsights] = useState(true);

  return (
    <div className="flex h-[calc(100vh-var(--header-h,64px))] bg-background">
      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="border-b bg-background/95 backdrop-blur-sm">
          <div className="flex items-center justify-between px-4 py-3">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-primary to-blue-600 rounded-lg">
                <FileSignature className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-semibold flex items-center gap-2">
                  CapEx Proposal Assistant
                  <Sparkles className="h-4 w-4 text-primary animate-pulse" />
                </h1>
                <p className="text-xs text-muted-foreground">Create, manage, and analyze proposals with AI</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowInsights(!showInsights)}
                className="text-xs"
              >
                <BarChart3 className="h-3.5 w-3.5 mr-1" />
                {showInsights ? 'Hide' : 'Show'} Insights
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="text-xs"
              >
                <Settings className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </div>

        {/* Welcome Message & Quick Actions */}
        {!conversationState && (
          <div className="flex-1 overflow-y-auto">
            <div className="max-w-3xl mx-auto p-6 space-y-6">
              {/* Welcome Section */}
              <div className="text-center py-8">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-primary/20 to-blue-600/20 rounded-full mb-4">
                  <Sparkles className="h-8 w-8 text-primary" />
                </div>
                <h2 className="text-2xl font-bold mb-2">Welcome to CapEx Assistant</h2>
                <p className="text-muted-foreground max-w-md mx-auto">
                  I can help you create proposals, analyze ROI, view existing proposals, and more. 
                  Just tell me what you need or choose an action below.
                </p>
              </div>

              {/* Quick Action Grid */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                <button
                  onClick={() => setConversationState({ action: 'create' })}
                  className="p-4 rounded-lg border-2 border-border hover:border-primary/50 hover:bg-primary/5 transition-all text-left group"
                >
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg group-hover:bg-primary/20 transition-colors">
                      <Plus className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">Create Proposal</p>
                      <p className="text-xs text-muted-foreground mt-1">Start a new CapEx request</p>
                    </div>
                  </div>
                </button>

                <button
                  onClick={() => setConversationState({ action: 'view' })}
                  className="p-4 rounded-lg border-2 border-border hover:border-primary/50 hover:bg-primary/5 transition-all text-left group"
                >
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-green-500/10 rounded-lg group-hover:bg-green-500/20 transition-colors">
                      <Eye className="h-4 w-4 text-green-600" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">View Proposals</p>
                      <p className="text-xs text-muted-foreground mt-1">Browse existing requests</p>
                    </div>
                  </div>
                </button>

                <button
                  onClick={() => setConversationState({ action: 'roi' })}
                  className="p-4 rounded-lg border-2 border-border hover:border-primary/50 hover:bg-primary/5 transition-all text-left group"
                >
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-purple-500/10 rounded-lg group-hover:bg-purple-500/20 transition-colors">
                      <Calculator className="h-4 w-4 text-purple-600" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">ROI Calculator</p>
                      <p className="text-xs text-muted-foreground mt-1">Estimate returns</p>
                    </div>
                  </div>
                </button>

                <button
                  onClick={() => setConversationState({ action: 'analytics' })}
                  className="p-4 rounded-lg border-2 border-border hover:border-primary/50 hover:bg-primary/5 transition-all text-left group"
                >
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-orange-500/10 rounded-lg group-hover:bg-orange-500/20 transition-colors">
                      <TrendingUp className="h-4 w-4 text-orange-600" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">Analytics</p>
                      <p className="text-xs text-muted-foreground mt-1">View insights & trends</p>
                    </div>
                  </div>
                </button>

                <button
                  onClick={() => setConversationState({ action: 'templates' })}
                  className="p-4 rounded-lg border-2 border-border hover:border-primary/50 hover:bg-primary/5 transition-all text-left group"
                >
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-cyan-500/10 rounded-lg group-hover:bg-cyan-500/20 transition-colors">
                      <FileText className="h-4 w-4 text-cyan-600" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">Templates</p>
                      <p className="text-xs text-muted-foreground mt-1">Use pre-built templates</p>
                    </div>
                  </div>
                </button>

                <button
                  onClick={() => setConversationState({ action: 'search' })}
                  className="p-4 rounded-lg border-2 border-border hover:border-primary/50 hover:bg-primary/5 transition-all text-left group"
                >
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-blue-500/10 rounded-lg group-hover:bg-blue-500/20 transition-colors">
                      <Search className="h-4 w-4 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">Search</p>
                      <p className="text-xs text-muted-foreground mt-1">Find specific proposals</p>
                    </div>
                  </div>
                </button>
              </div>

              {/* Sample Messages */}
              <div className="border-t pt-6">
                <p className="text-xs text-muted-foreground mb-3">Or try saying:</p>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setConversationState({ message: "I need ₹50L for server upgrade" })}
                    className="px-3 py-1.5 text-xs bg-muted hover:bg-muted/80 rounded-full border border-border/50 hover:border-primary/30 transition-all"
                  >
                    "I need ₹50L for server upgrade"
                  </button>
                  <button
                    onClick={() => setConversationState({ message: "Show me pending proposals" })}
                    className="px-3 py-1.5 text-xs bg-muted hover:bg-muted/80 rounded-full border border-border/50 hover:border-primary/30 transition-all"
                  >
                    "Show me pending proposals"
                  </button>
                  <button
                    onClick={() => setConversationState({ message: "Calculate ROI for ₹1Cr investment" })}
                    className="px-3 py-1.5 text-xs bg-muted hover:bg-muted/80 rounded-full border border-border/50 hover:border-primary/30 transition-all"
                  >
                    "Calculate ROI for ₹1Cr investment"
                  </button>
                  <button
                    onClick={() => setConversationState({ message: "Copy my last approved proposal" })}
                    className="px-3 py-1.5 text-xs bg-muted hover:bg-muted/80 rounded-full border border-border/50 hover:border-primary/30 transition-all"
                  >
                    "Copy my last approved proposal"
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
                seedMessage={conversationState.message || `/start_${conversationState.action || 'chat'}`}
                initialSessionId={sessionId}
              />
            </ChatProvider>
          </div>
        )}
      </div>

      {/* Right Sidebar - Insights Panel */}
      {showInsights && (
        <div className="w-80 border-l bg-muted/10 p-4 overflow-y-auto">
          <ProposalInsightsPanel 
            snapshot={conversationState} 
            sessionId={sessionId}
          />
        </div>
      )}
    </div>
  );
}