'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Button, Card, Input } from '@synteraiq/design-system';
import { Send, Sparkles, Bot } from 'lucide-react';

interface ApprovalAIChatProps {
  approval: any;
  onClose?: () => void;
}

export function ApprovalAIChat({ approval }: ApprovalAIChatProps) {
  const [messages, setMessages] = useState<Array<{text: string, sender: 'user' | 'bot'}>>([]);
  const [inputValue, setInputValue] = useState('');
  const [busy, setBusy] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const suggestedQueries = [
    'Summarize this approval request',
    'What is the ROI?',
    'What are the benefits?',
    'Show risk analysis',
    'Compare with similar projects',
    'What is the available budget?'
  ];

  useEffect(() => {
    // Initial greeting
    setMessages([{
      text: `I'm here to help you understand the approval request for **${approval.proposal_name}**. You can ask me about ROI, benefits, risks, budget, or any other details.`,
      sender: 'bot'
    }]);
  }, [approval]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ 
      top: scrollRef.current.scrollHeight, 
      behavior: 'smooth' 
    });
  }, [messages]);

  const generateResponse = (query: string) => {
    const lowerQuery = query.toLowerCase();
    
    if (lowerQuery.includes('summarize') || lowerQuery.includes('summary')) {
      return `## Summary of ${approval.proposal_name}

**Department:** ${approval.department}
**Amount Requested:** ${approval.amount}
**Current Status:** ${approval.status}

**Key Points:**
• ROI: ${approval.roi || '125%'} with payback in ${approval.payback_period || '18 months'}
• Strategic alignment: ${approval.nfa_details?.strategic_alignment || 'Digital transformation'}
• Risk level: ${approval.nfa_details?.risk_assessment || 'Low'}
• Vendor: ${approval.nfa_details?.vendor_details || 'Approved vendor'}

**Benefits:**
${approval.benefits || 'Enhanced operational efficiency and cost savings'}

**Current Stage:** ${approval.current_stage} (${approval.days_pending} days pending)

**Recommendation:** This proposal shows strong ROI and aligns with strategic objectives.`;
    }
    
    if (lowerQuery.includes('roi') || lowerQuery.includes('return')) {
      return `## ROI Analysis

**Projected ROI:** ${approval.roi || '125%'}
**Payback Period:** ${approval.payback_period || '18 months'}

**Financial Breakdown:**
• Initial Investment: ${approval.amount}
• Expected Annual Savings: ₹${Math.round(parseInt(approval.amount.replace(/[₹L,]/g, '')) * 0.8)}L
• 3-Year Net Benefit: ₹${Math.round(parseInt(approval.amount.replace(/[₹L,]/g, '')) * 1.5)}L

**ROI Drivers:**
1. Operational efficiency improvements (40%)
2. Cost reduction through automation (35%)
3. Revenue enhancement opportunities (25%)

This ROI is **above average** compared to similar ${approval.department} projects.`;
    }
    
    if (lowerQuery.includes('benefit')) {
      return `## Project Benefits

**Primary Benefits:**
${approval.benefits || '• Enhanced security infrastructure\n• 40% reduction in incidents\n• Improved compliance posture'}

**Quantifiable Impacts:**
• Cost Savings: ₹${Math.round(parseInt(approval.amount.replace(/[₹L,]/g, '')) * 0.4)}L annually
• Efficiency Gain: 30% reduction in process time
• Risk Mitigation: 60% reduction in security incidents

**Strategic Benefits:**
• Aligns with ${approval.nfa_details?.strategic_alignment || 'digital transformation initiative'}
• Enhances competitive positioning
• Improves stakeholder confidence

**Timeline to Benefits:**
• Immediate: Basic infrastructure improvements
• 3 months: Full operational benefits
• 6 months: Complete ROI realization`;
    }
    
    if (lowerQuery.includes('risk')) {
      return `## Risk Analysis

**Overall Risk Level:** ${approval.nfa_details?.risk_assessment || 'Low'}

**Key Risks Identified:**
1. **Implementation Risk** - Low
   • Mitigation: Phased rollout with pilot testing
   
2. **Budget Overrun Risk** - Low
   • Mitigation: Fixed-price contract with ${approval.nfa_details?.vendor_details || 'vendor'}
   
3. **Timeline Risk** - Medium
   • Mitigation: Buffer time included, parallel workstreams

**Risk Score:** 24/100 (Low Risk)

**Contingency Plans:**
• 10% budget buffer allocated
• Alternative vendor identified
• Rollback procedures defined

No critical risks identified that would prevent approval.`;
    }
    
    if (lowerQuery.includes('budget') || lowerQuery.includes('available')) {
      return `## Budget Analysis

**Budget Details:**
• Amount Requested: ${approval.budget_requested || approval.amount}
• Department Budget Available: ${approval.budget_available || '₹150L'}
• Utilization After Approval: ${Math.round((parseInt(approval.amount.replace(/[₹L,]/g, '')) / parseInt((approval.budget_available || '₹150L').replace(/[₹L,]/g, ''))) * 100)}%

**Department: ${approval.department}**
• Annual Budget: ₹500L
• YTD Spent: ₹350L
• Available: ${approval.budget_available || '₹150L'}
• Pending Approvals: ₹65L

**Budget Impact:**
This approval would utilize ${Math.round((parseInt(approval.amount.replace(/[₹L,]/g, '')) / 150) * 100)}% of available budget, leaving sufficient funds for planned Q4 initiatives.

**Recommendation:** Budget is available and allocation is justified.`;
    }
    
    if (lowerQuery.includes('compare') || lowerQuery.includes('similar')) {
      return `## Comparison with Similar Projects

**Similar Recent Approvals:**

1. **Security System Upgrade (Q2 2024)**
   • Amount: ₹30L
   • ROI Achieved: 135%
   • Status: Successfully completed

2. **Infrastructure Modernization (Q1 2024)**
   • Amount: ₹45L
   • ROI Achieved: 118%
   • Status: On track

**This Proposal vs Average:**
• ROI: ${approval.roi || '125%'} vs 127% average ✓
• Payback: ${approval.payback_period || '18 months'} vs 20 months average ✓
• Risk: ${approval.nfa_details?.risk_assessment || 'Low'} vs Medium average ✓

**Conclusion:** This proposal performs at or above average compared to similar initiatives.`;
    }
    
    // Default response
    return `I can help you understand various aspects of this approval request. You can ask me about:

• **Summary** - Get a complete overview
• **ROI** - Detailed return on investment analysis
• **Benefits** - Project benefits and impacts
• **Risks** - Risk assessment and mitigation
• **Budget** - Available budget and allocation
• **Comparison** - Compare with similar projects

What would you like to know?`;
  };

  const sendMessage = () => {
    if (!inputValue.trim()) return;
    
    const userMessage = inputValue.trim();
    setMessages(prev => [...prev, { text: userMessage, sender: 'user' }]);
    setInputValue('');
    setBusy(true);
    
    // Simulate AI response
    setTimeout(() => {
      const response = generateResponse(userMessage);
      setMessages(prev => [...prev, { text: response, sender: 'bot' }]);
      setBusy(false);
    }, 1000);
  };

  return (
    <Card className="h-full flex flex-col">
      {/* Header */}
      <div className="p-3 border-b flex items-center gap-2">
        <div className="p-1.5 bg-gradient-to-br from-purple-500/20 to-purple-600/20 rounded">
          <Bot className="h-4 w-4 text-purple-600" />
        </div>
        <div className="flex-1">
          <h3 className="text-sm font-semibold">AI Assistant</h3>
          <p className="text-xs text-muted-foreground">Ask about {approval.id}</p>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-3">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-lg px-3 py-2 ${
                msg.sender === 'user'
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted'
              }`}
            >
              {msg.sender === 'bot' && (
                <div className="flex items-center gap-1 mb-1">
                  <Sparkles className="h-3 w-3" />
                  <span className="text-xs font-medium">AI</span>
                </div>
              )}
              <div className="text-sm whitespace-pre-wrap">{msg.text}</div>
            </div>
          </div>
        ))}
        
        {busy && (
          <div className="flex justify-start">
            <div className="bg-muted rounded-lg px-3 py-2">
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 bg-primary rounded-full animate-pulse" />
                <div className="h-2 w-2 bg-primary rounded-full animate-pulse" style={{ animationDelay: '0.2s' }} />
                <div className="h-2 w-2 bg-primary rounded-full animate-pulse" style={{ animationDelay: '0.4s' }} />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Suggested Queries */}
      {messages.length === 1 && (
        <div className="px-3 pb-2">
          <p className="text-xs text-muted-foreground mb-2">Suggested queries:</p>
          <div className="flex flex-wrap gap-1">
            {suggestedQueries.map((query, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setInputValue(query);
                  setTimeout(() => sendMessage(), 100);
                }}
                className="px-2 py-1 text-xs bg-muted hover:bg-muted/80 rounded-full border border-border/50 hover:border-primary/30 transition-all"
              >
                {query}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="p-3 border-t">
        <div className="flex gap-2">
          <Input
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Ask about ROI, benefits, risks..."
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                sendMessage();
              }
            }}
            disabled={busy}
            className="flex-1 text-sm"
          />
          <Button 
            onClick={sendMessage} 
            disabled={busy || !inputValue.trim()}
            size="sm"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
}