'use client';

import React, { useState, useCallback } from 'react';
import { AIMessages, AIBottom, Message } from "@synteraiq/design-system";
import { cn } from "@synteraiq/design-system";
import { Check, X, Clock, Eye, ChevronLeft, ChevronRight, Calendar, Mail, FileText, ArrowLeft } from 'lucide-react';

interface ApprovalItem {
  id: string;
  proposalId: string;
  title: string;
  requestor: string;
  amount: number;
  department: string;
  date: string;
  status: 'submitted' | 'pending_approval' | 'approved' | 'rejected' | 'on_hold' | 'draft' | 'cancelled';
}

interface ApprovalAssistantProps {
  apiUrl?: string;
  placeholder?: string;
  className?: string;
  buttonClassName?: string;
  gradient?: string;
  useMockData?: boolean;
  mockResponses?: { [key: string]: string };
}

export default function ApprovalAssistant({
  apiUrl = '/api/chat/approvals',
  placeholder = "Ask about approval status, workflows, or pending items...",
  className,
  buttonClassName,
  gradient = "from-green-500 to-green-600",
  useMockData = true,
  mockResponses = {}
}: ApprovalAssistantProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome-1',
      text: 'Hello! I\'m your Approvals Assistant. You have 3 pending proposals to review.',
      sender: 'bot',
      timestamp: new Date().toISOString()
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [showApprovals, setShowApprovals] = useState(true); // Show by default
  const [currentApprovalIndex, setCurrentApprovalIndex] = useState(0);
  const [showHoldFlow, setShowHoldFlow] = useState(false);
  const [selectedApproval, setSelectedApproval] = useState<ApprovalItem | null>(null);

  // Mock pending approvals data
  const mockApprovals: ApprovalItem[] = [
    {
      id: '1',
      proposalId: 'REQ-2024-1001',
      title: 'Equipment Purchase',
      requestor: 'John Smith',
      amount: 125000,
      department: 'Manufacturing',
      date: '2024-01-15',
      status: 'pending_approval'
    },
    {
      id: '2',
      proposalId: 'REQ-2024-1002',
      title: 'Software License Renewal',
      requestor: 'Sarah Johnson',
      amount: 45000,
      department: 'IT',
      date: '2024-01-16',
      status: 'pending_approval'
    },
    {
      id: '3',
      proposalId: 'REQ-2024-1003',
      title: 'Facility Expansion',
      requestor: 'Mike Chen',
      amount: 380000,
      department: 'Operations',
      date: '2024-01-17',
      status: 'pending_approval'
    }
  ];

  const [approvals, setApprovals] = useState<ApprovalItem[]>(mockApprovals);

  const handleApprovalAction = useCallback((approvalId: string, action: 'approve' | 'reject' | 'hold') => {
    const approval = approvals.find(a => a.id === approvalId);
    
    if (action === 'hold' && approval) {
      // Show hold flow instead of updating status immediately
      setSelectedApproval(approval);
      setShowHoldFlow(true);
      setShowApprovals(false);
      return;
    }

    setApprovals(prev => prev.map(approval => 
      approval.id === approvalId 
        ? { ...approval, status: action === 'approve' ? 'approved' : action === 'reject' ? 'rejected' : 'on_hold' }
        : approval
    ));

    // Send a message about the action
    if (approval) {
      const actionMessage: Message = {
        id: `action-${Date.now()}`,
        text: `✅ ${approval.title} (${approval.proposalId}) has been ${action === 'approve' ? 'approved' : action === 'reject' ? 'rejected' : 'put on hold'}.`,
        sender: 'bot',
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, actionMessage]);
    }
  }, [approvals]);

  const generateMockResponse = (userMessage: string): string => {
    const lowerMessage = userMessage.toLowerCase();
    
    // Check for custom mock responses first
    for (const [key, response] of Object.entries(mockResponses)) {
      if (lowerMessage.includes(key.toLowerCase())) {
        return response;
      }
    }
    
    // Approval-specific responses
    if (lowerMessage.includes('pending') || lowerMessage.includes('approval')) {
      setShowApprovals(true);
      return `You have ${approvals.filter(a => a.status === 'pending_approval').length} pending approvals. I've displayed them above for your review.`;
    }
    
    if (lowerMessage.includes('help')) {
      return "I can help you with:\n• Reviewing pending approvals\n• Checking approval status\n• Understanding approval workflows\n• Tracking approval history\n\nJust ask me what you'd like to know!";
    }
    
    if (lowerMessage.includes('hello') || lowerMessage.includes('hi')) {
      return "Hello! I'm your Approval Assistant. I can help you review and manage pending approvals. Would you like to see your pending items?";
    }
    
    return "I understand you're asking about approvals. Would you like me to show you the pending items or help with something specific?";
  };

  const sendMessage = useCallback(async (messageText: string) => {
    if (!messageText.trim()) return;

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      text: messageText,
      sender: 'user',
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    if (useMockData) {
      // Simulate API delay
      setTimeout(() => {
        const botResponse: Message = {
          id: `bot-${Date.now()}`,
          text: generateMockResponse(messageText),
          sender: 'bot',
          timestamp: new Date().toISOString()
        };
        setMessages(prev => [...prev, botResponse]);
        setIsLoading(false);
      }, 1000);
    } else {
      // Use real API
      try {
        const response = await fetch(apiUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            message: messageText,
          }),
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        const botMessage: Message = {
          id: data.response.id,
          text: data.response.text,
          sender: 'bot',
          timestamp: data.response.timestamp
        };

        setMessages(prev => [...prev, botMessage]);
      } catch (err) {
        console.error('Failed to send message:', err);
        const errorBotMessage: Message = {
          id: `error-${Date.now()}`,
          text: "I'm sorry, I'm having trouble processing your request right now. Please try again later.",
          sender: 'bot',
          timestamp: new Date().toISOString()
        };
        setMessages(prev => [...prev, errorBotMessage]);
      } finally {
        setIsLoading(false);
      }
    }
  }, [apiUrl, useMockData, mockResponses]);

  const handleScheduleMeeting = useCallback((approval: ApprovalItem) => {
    const message: Message = {
      id: `meeting-${Date.now()}`,
      text: `📅 Scheduling a meeting for ${approval.title}. In production, this would open your calendar to schedule a review meeting.`,
      sender: 'bot',
      timestamp: new Date().toISOString()
    };
    setMessages(prev => [...prev, message]);
    setShowHoldFlow(false);
    setShowApprovals(true);
  }, []);

  const handleSendEmail = useCallback((approval: ApprovalItem) => {
    const message: Message = {
      id: `email-${Date.now()}`,
      text: `📧 Preparing follow-up email for ${approval.title}. In production, this would open an email template for clarification.`,
      sender: 'bot',
      timestamp: new Date().toISOString()
    };
    setMessages(prev => [...prev, message]);
    setShowHoldFlow(false);
    setShowApprovals(true);
  }, []);

  const handleRequestMoreInfo = useCallback((approval: ApprovalItem) => {
    const message: Message = {
      id: `info-${Date.now()}`,
      text: `📋 Requesting additional information for ${approval.title}. In production, this would send a request for more documentation.`,
      sender: 'bot',
      timestamp: new Date().toISOString()
    };
    setMessages(prev => [...prev, message]);
    setShowHoldFlow(false);
    setShowApprovals(true);
  }, []);

  const handleBackFromHold = useCallback(() => {
    setShowHoldFlow(false);
    setShowApprovals(true);
  }, []);

  const currentApproval = approvals[currentApprovalIndex];
  const pendingApprovals = approvals.filter(a => a.status === 'pending_approval');

  return (
    <div className={cn("flex flex-col h-full", className)}>
      {/* Hold Flow Display */}
      {showHoldFlow && selectedApproval && (
        <div className="p-4 mb-4">
          <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden">
            <div className="p-4">
              <div className="flex items-center space-x-3 mb-4">
                <button
                  onClick={handleBackFromHold}
                  className="flex items-center text-sm font-medium text-gray-600 hover:text-gray-900"
                >
                  <ArrowLeft className="w-4 h-4 mr-1" />
                  Back
                </button>
                <h3 className="text-base font-semibold text-gray-900">Review Approvals</h3>
              </div>
              
              <div className="space-y-1 mb-4">
                <div className="text-sm font-medium text-gray-900">
                  {selectedApproval.title}
                </div>
                <div className="text-sm text-gray-500">
                  ID: {selectedApproval.proposalId}
                </div>
                <div className="text-sm text-orange-600 font-medium">
                  This proposal has been put on hold
                </div>
              </div>

              <p className="text-sm text-gray-700 mb-4">What would you like to do next?</p>

              <div className="space-y-3">
                <button
                  onClick={() => handleScheduleMeeting(selectedApproval)}
                  className="w-full flex items-center gap-3 p-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-colors"
                >
                  <Calendar className="w-5 h-5" />
                  <div className="text-left">
                    <div className="font-medium">Schedule a Meeting</div>
                    <div className="text-sm opacity-90">Set up a review meeting</div>
                  </div>
                </button>
                
                <button
                  onClick={() => handleSendEmail(selectedApproval)}
                  className="w-full flex items-center gap-3 p-3 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-lg hover:from-purple-600 hover:to-purple-700 transition-colors"
                >
                  <Mail className="w-5 h-5" />
                  <div className="text-left">
                    <div className="font-medium">Follow-up</div>
                    <div className="text-sm opacity-90">Send email for clarification</div>
                  </div>
                </button>
                
                <button
                  onClick={() => handleRequestMoreInfo(selectedApproval)}
                  className="w-full flex items-center gap-3 p-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg hover:from-orange-600 hover:to-orange-700 transition-colors"
                >
                  <FileText className="w-5 h-5" />
                  <div className="text-left">
                    <div className="font-medium">Ask information</div>
                    <div className="text-sm opacity-90">Request additional details</div>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Approval Card Display */}
      {showApprovals && pendingApprovals.length > 0 && !showHoldFlow && (
        <div className="p-4 mb-4">
          <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden">
            {/* Content */}
            <div className="p-4">
              <div className="flex items-center gap-2 mb-4">
                <ChevronLeft className="w-5 h-5 text-gray-400" />
                <div>
                  <h4 className="font-semibold text-gray-900 text-base">Review Proposals</h4>
                  <p className="text-sm text-gray-500">
                    {pendingApprovals.length} pending proposals
                  </p>
                </div>
              </div>

              {/* Navigation */}
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm text-gray-500">
                  {currentApprovalIndex + 1} of {approvals.length}
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() => setCurrentApprovalIndex(Math.max(0, currentApprovalIndex - 1))}
                    disabled={currentApprovalIndex === 0}
                    className="p-1 rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="w-4 h-4 text-gray-400" />
                  </button>
                  <button
                    onClick={() => setCurrentApprovalIndex(Math.min(approvals.length - 1, currentApprovalIndex + 1))}
                    disabled={currentApprovalIndex === approvals.length - 1}
                    className="p-1 rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ChevronRight className="w-4 h-4 text-gray-400" />
                  </button>
                </div>
              </div>

              {/* Current Approval Details */}
              <div className="mb-4">
                <h4 className="font-medium text-base mb-1">
                  {currentApproval.title} - {currentApproval.proposalId}
                </h4>
                <p className="text-sm text-gray-600">{currentApproval.requestor}</p>
              </div>

              {/* Action Buttons */}
              {currentApproval.status === 'pending_approval' && (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => handleApprovalAction(currentApproval.id, 'approve')}
                    className="flex items-center justify-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg text-sm font-medium hover:bg-green-600 transition-colors"
                  >
                    <Check className="w-4 h-4" />
                    Approve
                  </button>
                  <button
                    onClick={() => handleApprovalAction(currentApproval.id, 'hold')}
                    className="flex items-center justify-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg text-sm font-medium hover:bg-orange-600 transition-colors"
                  >
                    <Clock className="w-4 h-4" />
                    Hold
                  </button>
                  <button
                    onClick={() => handleApprovalAction(currentApproval.id, 'reject')}
                    className="flex items-center justify-center gap-2 px-4 py-2 bg-red-500 text-white rounded-lg text-sm font-medium hover:bg-red-600 transition-colors"
                  >
                    <X className="w-4 h-4" />
                    Reject
                  </button>
                  <button
                    onClick={() => {
                      const detailMessage: Message = {
                        id: `detail-${Date.now()}`,
                        text: `Viewing details for ${currentApproval.title}. This would open a detailed view in production.`,
                        sender: 'bot',
                        timestamp: new Date().toISOString()
                      };
                      setMessages(prev => [...prev, detailMessage]);
                    }}
                    className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg text-sm font-medium hover:bg-blue-600 transition-colors"
                  >
                    <Eye className="w-4 h-4" />
                    View Details
                  </button>
                </div>
              )}

              {/* Status Badge for non-pending items */}
              {currentApproval.status !== 'pending_approval' && (
                <div className="flex justify-center">
                  <span className={cn(
                    "px-4 py-2 rounded-full text-sm font-medium",
                    currentApproval.status === 'approved' && "bg-green-100 text-green-800",
                    currentApproval.status === 'rejected' && "bg-red-100 text-red-800",
                    currentApproval.status === 'on_hold' && "bg-orange-100 text-orange-800"
                  )}>
                    {currentApproval.status.charAt(0).toUpperCase() + currentApproval.status.slice(1)}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto min-h-0">
        <AIMessages 
          messages={messages} 
          isLoading={isLoading}
          className="h-full"
          buttonClassName={buttonClassName}
        />
      </div>
      
      {/* Chat Input */}
      <div className="border-t pt-2">
        <AIBottom 
          onSendMessage={sendMessage}
          isLoading={isLoading}
          placeholder={placeholder}
          buttonClassName={buttonClassName}
        />
      </div>
    </div>
  );
}