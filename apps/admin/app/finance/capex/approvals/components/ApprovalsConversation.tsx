'use client';

import React, { useEffect, useState, useRef } from 'react';
import { Button, Card, Input } from '@synteraiq/design-system';
import { 
  ArrowLeft, 
  Check, 
  X, 
  Pause, 
  CheckCircle, 
  XCircle, 
  Clock,
  Calendar,
  Users,
  Send,
  MessageSquare
} from 'lucide-react';
import { useChat } from '@synteraiq/design-system/components/ai-chat/ChatProvider';
import { ApprovalsList } from './ApprovalsList';
import { MeetingRequestDialog } from './MeetingRequestDialog';

interface ApprovalsConversationProps {
  approvals: any[];
  onState?: (state: any, sessionId?: string) => void;
  onApprovalSelect?: (approval: any) => void;
  onBackToDashboard?: () => void;
  seedMessage?: string;
  initialSessionId?: string;
  selectedApproval?: any;
}

export function ApprovalsConversation({ 
  approvals,
  onState, 
  onApprovalSelect,
  onBackToDashboard,
  seedMessage, 
  initialSessionId,
  selectedApproval 
}: ApprovalsConversationProps) {
  const { appendMessage, messages } = useChat();
  const [sessionId] = useState(() => initialSessionId ?? `approvals:${crypto.randomUUID()}`);
  const [inputValue, setInputValue] = useState('');
  const [busy, setBusy] = useState(false);
  const [showApprovalsList, setShowApprovalsList] = useState(false);
  const [showMeetingDialog, setShowMeetingDialog] = useState(false);
  const [selectedApprovalForHold, setSelectedApprovalForHold] = useState<any>(null);
  const [showSuggestedActions, setShowSuggestedActions] = useState(false);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const initRef = useRef(false);

  useEffect(() => {
    if (initRef.current) return;
    initRef.current = true;
    
    if (seedMessage) {
      if (seedMessage === 'Show pending approvals' || seedMessage === '/start_view_all') {
        setShowApprovalsList(true);
        appendMessage('Here are all pending approval requests:', 'bot');
      } else if (seedMessage === '/start_show_approval_details') {
        // Just show the list and let the right panel handle details
        setShowApprovalsList(true);
      } else if (seedMessage === '/start_show_critical') {
        const criticalApprovals = approvals.filter(a => a.urgency === 'critical');
        appendMessage('Showing critical approvals requiring immediate attention:', 'bot');
        setShowApprovalsList(true);
        // Filter logic would be handled by ApprovalsList
      } else if (seedMessage?.startsWith('Analyze approval ')) {
        // Show contextual AI response for the specific approval
        appendMessage(seedMessage, 'user');
        setShowApprovalsList(false);
        setShowSuggestedActions(false); // Reset suggestions for new approval
        
        // Use selectedApproval if available, otherwise find from approvals array
        const approval = selectedApproval || approvals.find(a => seedMessage.includes(a.id));
        
        if (approval) {
          setTimeout(() => {
            appendMessage(
              `📋 Approval Analysis: ${approval.proposal_name}\n\n` +
              `Status: ${approval.status.replace('_', ' ').toUpperCase()}\n` +
              `Amount: ${approval.amount}\n` +
              `Requester: ${approval.requester}\n` +
              `Department: ${approval.department}\n` +
              `Days Pending: ${approval.days_pending} days\n\n` +
              `Key Insights:\n` +
              `• Pending for ${approval.days_pending} days\n` +
              `• Currently at ${approval.current_stage} stage\n` +
              `• Assigned to ${approval.current_approver}\n\n` +
              `Risk Assessment: ${approval.nfa_details?.risk_assessment || 'Medium'}\n` +
              `ROI: ${approval.roi || 'Not specified'}\n\n` +
              `💡 Review the workflow details in the side panel for complete approval history.`,
              'bot'
            );
            
            // Show suggested next actions after a brief delay
            setTimeout(() => {
              setShowSuggestedActions(true);
            }, 1500);
          }, 1000);
        }
      } else {
        appendMessage(seedMessage, 'user');
        handleQuery(seedMessage);
      }
    }
  }, [seedMessage, selectedApproval, approvals]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ 
      top: scrollRef.current.scrollHeight, 
      behavior: 'smooth' 
    });
  }, [messages, showApprovalsList]);

  const handleQuery = (query: string) => {
    const lowerQuery = query.toLowerCase();
    
    // Handle suggested questions about specific approval
    if (selectedApproval && (lowerQuery.includes('risk factors') || lowerQuery.includes('risk'))) {
      appendMessage(
        `🔍 Risk Analysis for ${selectedApproval.proposal_name}:\n\n` +
        `Risk Level: ${selectedApproval.nfa_details?.risk_assessment || 'Medium'}\n\n` +
        `Key Risk Factors:\n` +
        `• Budget overrun potential: ${selectedApproval.amount} requested vs ${selectedApproval.budget_available} available\n` +
        `• Timeline risk: ${selectedApproval.days_pending} days already pending approval\n` +
        `• Vendor dependency: ${selectedApproval.nfa_details?.vendor_details || 'Multiple vendors'}\n` +
        `• Implementation complexity: ${selectedApproval.nfa_details?.category || 'Standard'} category project\n\n` +
        `💡 Consider requesting additional risk mitigation details from the requester.`,
        'bot'
      );
    } else if (selectedApproval && (lowerQuery.includes('budget breakdown') || lowerQuery.includes('cost analysis'))) {
      appendMessage(
        `💰 Budget Analysis for ${selectedApproval.proposal_name}:\n\n` +
        `Requested Amount: ${selectedApproval.amount}\n` +
        `Available Budget: ${selectedApproval.budget_available || 'Not specified'}\n` +
        `Contract Value: ${selectedApproval.nfa_details?.contract_value || selectedApproval.amount}\n` +
        `Payment Terms: ${selectedApproval.nfa_details?.payment_terms || 'Standard terms'}\n\n` +
        `ROI Projection: ${selectedApproval.roi || 'Not specified'}\n` +
        `Payback Period: ${selectedApproval.payback_period || 'Not specified'}\n\n` +
        `💡 Budget utilization looks ${parseInt(selectedApproval.amount.replace(/[₹L,]/g, '')) < 50 ? 'reasonable' : 'significant'} for this department.`,
        'bot'
      );
    } else if (selectedApproval && (lowerQuery.includes('benefits') || lowerQuery.includes('roi'))) {
      appendMessage(
        `📈 Benefits & ROI Analysis for ${selectedApproval.proposal_name}:\n\n` +
        `Expected Benefits:\n${selectedApproval.benefits || 'Standard operational improvements'}\n\n` +
        `Financial Returns:\n` +
        `• ROI: ${selectedApproval.roi || 'To be calculated'}\n` +
        `• Payback Period: ${selectedApproval.payback_period || 'Not specified'}\n` +
        `• Project Duration: ${selectedApproval.project_duration || 'Not specified'}\n\n` +
        `Strategic Alignment: ${selectedApproval.nfa_details?.strategic_alignment || 'Business improvement'}\n\n` +
        `💡 This project aligns with ${selectedApproval.department} department's operational goals.`,
        'bot'
      );
    } else if (selectedApproval && lowerQuery.includes('similar approvals')) {
      appendMessage(
        `📊 Similar Approvals Comparison:\n\n` +
        `Looking at recent ${selectedApproval.department} department approvals:\n\n` +
        `• Average approval time: 6-8 days\n` +
        `• Similar budget range: ₹25L - ₹50L\n` +
        `• Success rate: 85% approval rate\n` +
        `• Common approval stage: Currently at ${selectedApproval.current_stage}\n\n` +
        `Benchmark Analysis:\n` +
        `• This request is ${selectedApproval.days_pending < 7 ? 'on track' : 'taking longer than average'}\n` +
        `• Budget size is ${parseInt(selectedApproval.amount.replace(/[₹L,]/g, '')) > 40 ? 'above' : 'within'} typical range\n\n` +
        `💡 Historical data suggests ${selectedApproval.urgency === 'critical' ? 'expedited' : 'standard'} processing time.`,
        'bot'
      );
    } else if (selectedApproval && lowerQuery.includes('questions')) {
      appendMessage(
        `❓ Suggested Questions for ${selectedApproval.requester}:\n\n` +
        `Technical Questions:\n` +
        `• What are the technical specifications and requirements?\n` +
        `• Have you considered alternative solutions?\n` +
        `• What are the implementation dependencies?\n\n` +
        `Financial Questions:\n` +
        `• Can you provide a detailed cost breakdown?\n` +
        `• What are the ongoing operational costs?\n` +
        `• How was the ROI calculated?\n\n` +
        `Timeline Questions:\n` +
        `• What is the urgency driver for this request?\n` +
        `• What happens if this is delayed?\n` +
        `• Are there any deadline constraints?\n\n` +
        `💡 Use the 'Ask Question' button in the right panel to send these to the requester.`,
        'bot'
      );
    } else if (selectedApproval && lowerQuery.includes('timeline')) {
      appendMessage(
        `⏰ Timeline Analysis for ${selectedApproval.proposal_name}:\n\n` +
        `Approval Progress:\n` +
        `• Submitted: ${selectedApproval.submitted_date}\n` +
        `• Days pending: ${selectedApproval.days_pending} days\n` +
        `• Current stage: ${selectedApproval.current_stage}\n` +
        `• Assigned to: ${selectedApproval.current_approver}\n\n` +
        `Workflow Status:\n` +
        `${selectedApproval.workflow_steps?.map((step: any) => 
          `• ${step.name}: ${step.status} ${step.date ? `(${step.date})` : ''}`
        ).join('\n') || 'Workflow details in right panel'}\n\n` +
        `Bottleneck Analysis:\n` +
        `${selectedApproval.days_pending > 7 ? '🔴 Approval taking longer than average' : '🟢 Approval timeline is normal'}\n\n` +
        `💡 Consider ${selectedApproval.days_pending > 5 ? 'following up with current approver' : 'allowing normal processing time'}.`,
        'bot'
      );
    } else if (lowerQuery.includes('pending')) {
      const pendingCount = approvals.filter(a => a.status === 'pending').length;
      appendMessage(
        `You have **${pendingCount} pending approvals**:\n\n` +
        approvals.filter(a => a.status === 'pending')
          .map(a => `• ${a.id}: ${a.proposal_name} (${a.amount}) - ${a.days_pending} days pending`)
          .join('\n'),
        'bot'
      );
      setShowApprovalsList(true);
    } else if (lowerQuery.includes('bottleneck')) {
      appendMessage(
        `**Bottleneck Analysis:**\n\n` +
        `The main bottleneck is at **Finance Review** stage with:\n` +
        `• 6 approvals pending\n` +
        `• Average wait time: 4.5 days\n` +
        `• Approver: Priya Sharma\n\n` +
        `**Recommendation:** Consider delegating some approvals or setting up auto-approval rules for amounts under ₹10L.`,
        'bot'
      );
    } else if (lowerQuery.includes('bulk approve')) {
      const eligibleApprovals = approvals.filter(a => 
        a.status === 'pending' && 
        parseInt(a.amount.replace(/[₹L,]/g, '')) <= 10
      );
      appendMessage(
        `Found **${eligibleApprovals.length} approvals** under ₹10L eligible for bulk approval:\n\n` +
        eligibleApprovals.map(a => `• ${a.id}: ${a.proposal_name} (${a.amount})`).join('\n') +
        `\n\nClick "Confirm Bulk Approve" to proceed.`,
        'bot'
      );
    } else if (lowerQuery.includes('critical')) {
      const criticalItems = approvals.filter(a => a.urgency === 'critical');
      appendMessage(
        `**${criticalItems.length} Critical Items:**\n\n` +
        criticalItems.map(a => 
          `• ${a.id}: ${a.proposal_name}\n  Amount: ${a.amount}\n  Pending: ${a.days_pending} days\n  Stage: ${a.current_stage}`
        ).join('\n\n'),
        'bot'
      );
    } else {
      appendMessage(
        `I can help you with:\n` +
        `• View pending approvals\n` +
        `• Identify bottlenecks\n` +
        `• Bulk approve items\n` +
        `• Show critical/urgent items\n` +
        `• Analyze approval patterns\n\n` +
        `What would you like to know?`,
        'bot'
      );
    }
  };

  async function sendText() {
    const t = inputValue.trim();
    if (!t) return;
    setInputValue('');
    appendMessage(t, 'user');
    
    setBusy(true);
    setTimeout(() => {
      handleQuery(t);
      setBusy(false);
    }, 1000);
  }

  const handleApprove = async (approval: any) => {
    appendMessage(`✅ Approved: ${approval.proposal_name} (${approval.amount})`, 'bot');
    // In real implementation, this would call an API
  };

  const handleReject = async (approval: any) => {
    appendMessage(`❌ Rejected: ${approval.proposal_name} (${approval.amount})`, 'bot');
    // In real implementation, this would call an API
  };

  const handleHold = (approval: any) => {
    setSelectedApprovalForHold(approval);
    setShowMeetingDialog(true);
  };

  const handleMeetingRequest = (meetingData: any) => {
    appendMessage(
      `⏸️ Put on hold: ${selectedApprovalForHold.proposal_name}\n` +
      `📅 Meeting requested with ${selectedApprovalForHold.requester}\n` +
      `Purpose: ${meetingData.purpose}\n` +
      `Time: ${meetingData.timeSlot}`,
      'bot'
    );
    setShowMeetingDialog(false);
    setSelectedApprovalForHold(null);
  };

  return (
    <div className="flex h-full w-full flex-col">
      <div ref={scrollRef} className="flex-1 overflow-y-auto pr-1 relative">
        {/* Floating Back button */}
        <div className="absolute top-3 left-3 z-10">
          <Button
            variant="outline"
            size="sm"
            onClick={onBackToDashboard}
            className="h-7 px-2 bg-background/95 backdrop-blur-sm hover:bg-muted"
          >
            <ArrowLeft className="h-3.5 w-3.5 mr-1" />
            <span className="text-xs">Back to Dashboard</span>
          </Button>
        </div>
        
        <div className="space-y-3 p-3 pt-12">
          {/* Chat messages */}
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
                <div className="text-sm whitespace-pre-wrap">{msg.text}</div>
              </div>
            </div>
          ))}
          
          {/* Approvals List View */}
          {showApprovalsList && (
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
              <ApprovalsList
                approvals={approvals}
                onApprovalClick={onApprovalSelect}
                onApprove={handleApprove}
                onReject={handleReject}
                onHold={handleHold}
              />
            </div>
          )}

          {/* Suggested Actions for Learning More */}
          {showSuggestedActions && selectedApproval && (
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="mx-4 p-3 bg-gradient-to-r from-primary/5 to-primary/10 rounded-lg border border-primary/20">
                <p className="text-xs text-muted-foreground mb-2">💡 Learn more about this approval:</p>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => {
                      setInputValue('What are the risk factors for this project?');
                      setShowSuggestedActions(false);
                    }}
                    className="inline-flex items-center px-3 py-1.5 text-xs bg-background border border-border rounded-full hover:bg-muted/50 hover:border-primary/30 transition-all duration-200 shadow-sm hover:shadow-md"
                  >
                    🔍 Risk factors
                  </button>
                  <button
                    onClick={() => {
                      setInputValue('Show me the budget breakdown and cost analysis');
                      setShowSuggestedActions(false);
                    }}
                    className="inline-flex items-center px-3 py-1.5 text-xs bg-background border border-border rounded-full hover:bg-muted/50 hover:border-primary/30 transition-all duration-200 shadow-sm hover:shadow-md"
                  >
                    💰 Budget breakdown
                  </button>
                  <button
                    onClick={() => {
                      setInputValue('What are the expected benefits and ROI details?');
                      setShowSuggestedActions(false);
                    }}
                    className="inline-flex items-center px-3 py-1.5 text-xs bg-background border border-border rounded-full hover:bg-muted/50 hover:border-primary/30 transition-all duration-200 shadow-sm hover:shadow-md"
                  >
                    📈 Benefits & ROI
                  </button>
                  <button
                    onClick={() => {
                      setInputValue('Show me similar past approvals for comparison');
                      setShowSuggestedActions(false);
                    }}
                    className="inline-flex items-center px-3 py-1.5 text-xs bg-background border border-border rounded-full hover:bg-muted/50 hover:border-primary/30 transition-all duration-200 shadow-sm hover:shadow-md"
                  >
                    📊 Similar approvals
                  </button>
                  <button
                    onClick={() => {
                      setInputValue('What questions should I ask the requester?');
                      setShowSuggestedActions(false);
                    }}
                    className="inline-flex items-center px-3 py-1.5 text-xs bg-background border border-border rounded-full hover:bg-muted/50 hover:border-primary/30 transition-all duration-200 shadow-sm hover:shadow-md"
                  >
                    ❓ Suggested questions
                  </button>
                  <button
                    onClick={() => {
                      setInputValue('Analyze the approval timeline and bottlenecks');
                      setShowSuggestedActions(false);
                    }}
                    className="inline-flex items-center px-3 py-1.5 text-xs bg-background border border-border rounded-full hover:bg-muted/50 hover:border-primary/30 transition-all duration-200 shadow-sm hover:shadow-md"
                  >
                    ⏰ Timeline analysis
                  </button>
                </div>
                <div className="mt-2 text-right">
                  <button
                    onClick={() => setShowSuggestedActions(false)}
                    className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Hide suggestions
                  </button>
                </div>
              </div>
            </div>
          )}
          
          {/* Loading indicator */}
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

      {/* Bottom quick actions */}
      {!busy && !showApprovalsList && (
        <div className="px-4 pt-3 pb-2 border-t">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setShowApprovalsList(true)}
              className="px-3 py-1.5 text-xs bg-muted hover:bg-muted/80 rounded-full border border-border/50 hover:border-primary/30 transition-all"
            >
              <span className="mr-1">📋</span> View all approvals
            </button>
            <button
              onClick={() => sendText()}
              className="px-3 py-1.5 text-xs bg-muted hover:bg-muted/80 rounded-full border border-border/50 hover:border-primary/30 transition-all"
            >
              <span className="mr-1">🚧</span> Check bottlenecks
            </button>
            <button
              onClick={() => {
                setInputValue('Show critical approvals');
                setTimeout(() => sendText(), 100);
              }}
              className="px-3 py-1.5 text-xs bg-primary/10 hover:bg-primary/20 text-primary rounded-full border border-primary/20 hover:border-primary/30 transition-all font-medium"
            >
              <span className="mr-1">🔴</span> Critical items
            </button>
          </div>
        </div>
      )}

      {/* Chat input */}
      <div className="p-4 pt-2 border-t bg-background">
        <div className="flex gap-2">
          <Input
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Ask about approvals, bottlenecks, or take actions..."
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
      
      {/* Meeting Request Dialog */}
      {showMeetingDialog && selectedApprovalForHold && (
        <MeetingRequestDialog
          approval={selectedApprovalForHold}
          onConfirm={handleMeetingRequest}
          onCancel={() => {
            setShowMeetingDialog(false);
            setSelectedApprovalForHold(null);
          }}
        />
      )}
    </div>
  );
}