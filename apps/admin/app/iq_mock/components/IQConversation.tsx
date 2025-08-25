'use client';

import React, { useEffect, useState } from 'react';
import { Button, Card, Input } from '@synteraiq/design-system';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { useChat } from '@synteraiq/design-system/components/ai-chat/ChatProvider';

interface IQConversationProps {
  onState?: (state: any, sessionId?: string) => void;
  seedMessage?: string;
  initialSessionId?: string;
}

export function IQConversation({ onState, seedMessage, initialSessionId }: IQConversationProps) {
  const { appendMessage, messages } = useChat();
  const [sessionId] = useState(() => initialSessionId ?? `iq:${crypto.randomUUID()}`);
  const [inputValue, setInputValue] = useState('');
  const [busy, setBusy] = useState(false);
  
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const initRef = React.useRef(false);

  useEffect(() => {
    if (initRef.current) return;
    initRef.current = true;
    
    // Initialize conversation
    if (seedMessage) {
      appendMessage(seedMessage, 'user');
      // Simulate AI response
      setTimeout(() => {
        const response = generateResponse(seedMessage);
        appendMessage(response, 'bot');
      }, 1000);
    }
  }, [seedMessage, appendMessage]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ 
      top: scrollRef.current.scrollHeight, 
      behavior: 'smooth' 
    });
  }, [messages]);

  const generateResponse = (message: string) => {
    const lowerMessage = message.toLowerCase();
    
    if (lowerMessage.includes('budget utilization')) {
      return `## Budget Utilization Analysis

Current utilization stands at **68%** across all modules:

**By Module:**
- **Proposal IQ**: ₹5.2Cr allocated, 72% utilized
- **Approvals IQ**: ₹3.5Cr processed, 12 pending
- **Analytics IQ**: ₹127.5Cr analyzed, 142% avg ROI
- **Projects IQ**: ₹4.8Cr allocated, 65% utilized  
- **AOP IQ**: ₹2.5Cr allocated, 68% utilized

**Key Insights:**
- Q3 spending is on track with projections
- 3 projects showing potential for reallocation (₹45L total)
- Consider expediting pending approvals to improve Q4 utilization

**Recommendations:**
1. Review underutilized project budgets
2. Fast-track critical pending proposals
3. Reallocate funds to high-ROI initiatives`;
    }
    
    if (lowerMessage.includes('pending approvals')) {
      return `## Pending Approvals Summary

You have **12 pending approvals** requiring attention:

**Critical (3):**
- PROP-047: Security Equipment (₹35L) - 5 days pending
- PROP-048: Infrastructure Upgrade (₹50L) - 3 days pending
- PRJ-006: Data Center Expansion (₹75L) - 7 days pending

**Standard (9):**
- Various proposals totaling ₹2.3Cr
- Average wait time: 4.2 days
- Bottleneck: Finance review stage (6 items)

**Action Items:**
1. Expedite critical approvals immediately
2. Send reminders to Finance team
3. Consider delegation for amounts under ₹10L`;
    }
    
    if (lowerMessage.includes('risk')) {
      return `## Risk Analysis Report

**Overall Risk Score: 24/100** (Low Risk)

**Risk Breakdown:**
- **Schedule Risk**: Low (15%) - Most projects on track
- **Budget Risk**: Low (20%) - Good budget control
- **Resource Risk**: Medium (35%) - Some capacity constraints
- **Compliance Risk**: Low (10%) - All requirements met

**Areas of Concern:**
1. **Delayed Approvals** - 3 critical items pending >5 days
2. **Resource Bottleneck** - IT team at 95% capacity
3. **Q4 Budget** - May need reallocation if current trends continue

**Mitigation Strategies:**
- Implement approval escalation for items >3 days
- Consider external resources for IT projects
- Monthly budget review meetings`;
    }
    
    if (lowerMessage.includes('executive summary')) {
      return `## Executive Summary - CapEx Intelligence Dashboard

**Period:** Q3 2024 | **Date:** ${new Date().toLocaleDateString()}

### Performance Highlights
- **Total Budget:** ₹150Cr allocated across 5 modules
- **Utilization:** 85% (₹127.5Cr committed/spent)
- **Active Items:** 47 proposals, 12 pending approvals, 156 analytics projects, 23 projects, 5 AOPs
- **ROI Achievement:** 142% average return

### Key Metrics
- Average approval time improved by 23% (5.2 days)
- Project success rate at 92%
- Budget efficiency score: 85/100

### Strategic Recommendations
1. **Immediate:** Expedite 3 critical pending approvals (₹160L)
2. **Short-term:** Reallocate ₹45L from underperforming projects
3. **Long-term:** Implement automated approval workflows for <₹10L

### Risk Assessment
Overall risk remains low at 24%. Primary concern is approval bottleneck in Finance department affecting 6 proposals.

**Next Review:** End of Q3 (2 weeks)`;
    }
    
    if (lowerMessage.includes('roi trends')) {
      return `## ROI Trends Analysis

**Current ROI Achievement: 145%** (Above Target)

### Monthly Progression
- **July:** 125% - Initial implementations
- **August:** 138% - Process optimizations
- **September:** 145% - Full deployment benefits

### Top Performers
1. **Cloud Migration** (PRJ-001): 215% ROI
2. **Automation Initiative** (PRJ-003): 180% ROI
3. **Security Upgrade** (PROP-045): 165% ROI

### Underperformers
- **Office Renovation** (PRJ-007): 45% ROI - Consider scope reduction
- **Training Program** (PROP-032): 60% ROI - Needs restructuring

### Projections
- Q4 Expected: 155% if current trends continue
- FY2025 Target: 135% (likely to exceed)

**Recommendation:** Focus investments on technology and automation initiatives showing highest returns.`;
    }
    
    // Default response
    return `I can help you analyze various aspects of your CapEx operations across all IQ modules. 

You can ask me about:
- Budget utilization and allocation
- Pending approvals and bottlenecks
- Risk analysis and mitigation
- Performance metrics and trends
- ROI analysis and projections
- Executive summaries and reports

What would you like to explore?`;
  };

  async function sendText() {
    const t = inputValue.trim();
    if (!t) return;
    setInputValue('');
    appendMessage(t, 'user');
    
    setBusy(true);
    // Simulate API call
    setTimeout(() => {
      const response = generateResponse(t);
      appendMessage(response, 'bot');
      setBusy(false);
    }, 1500);
  }

  return (
    <div className="flex h-full w-full flex-col">
      <div ref={scrollRef} className="flex-1 overflow-y-auto pr-1 relative">
        {/* Floating Back button */}
        <div className="absolute top-3 left-3 z-10">
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.location.href = '/iq'}
            className="h-7 px-2 bg-background/95 backdrop-blur-sm hover:bg-muted"
          >
            <ArrowLeft className="h-3.5 w-3.5 mr-1" />
            <span className="text-xs">Back to IQ Dashboard</span>
          </Button>
        </div>
        
        <div className="space-y-3 p-3 pt-12">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-lg px-4 py-2 ${
                  msg.sender === 'user'
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted'
                }`}
              >
                {msg.sender === 'bot' && (
                  <div className="flex items-center gap-2 mb-1">
                    <Sparkles className="h-3 w-3" />
                    <span className="text-xs font-medium">AI Intelligence</span>
                  </div>
                )}
                <div className="text-sm whitespace-pre-wrap">{msg.text}</div>
              </div>
            </div>
          ))}
          
          {busy && (
            <div className="flex justify-start">
              <div className="bg-muted rounded-lg px-4 py-2">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 bg-primary rounded-full animate-pulse" />
                  <div className="h-2 w-2 bg-primary rounded-full animate-pulse" style={{ animationDelay: '0.2s' }} />
                  <div className="h-2 w-2 bg-primary rounded-full animate-pulse" style={{ animationDelay: '0.4s' }} />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Chat input */}
      <div className="border-t bg-background p-4">
        <div className="flex gap-2">
          <Input
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Ask about budgets, approvals, performance metrics..."
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                sendText();
              }
            }}
            disabled={busy}
          />
          <Button onClick={sendText} disabled={busy}>
            Send
          </Button>
        </div>
      </div>
    </div>
  );
}