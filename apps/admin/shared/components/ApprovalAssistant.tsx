'use client';

import React, { useState, useCallback } from 'react';
import { AIMessages, AIBottom, Message } from '@synteraiq/design-system';
import { cn } from '@synteraiq/utils';
import { Check, X, Clock, Eye, ChevronLeft, ChevronRight } from 'lucide-react';

interface ApprovalItem {
  id: string;
  proposalId: string;
  title: string;
  requestor: string;
  amount: number;
  department: string;
  date: string;
  status: 'pending' | 'approved' | 'rejected' | 'hold';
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
      status: 'pending'
    },
    {
      id: '2',
      proposalId: 'REQ-2024-1002',
      title: 'Software License Renewal',
      requestor: 'Sarah Johnson',
      amount: 45000,
      department: 'IT',
      date: '2024-01-16',
      status: 'pending'
    },
    {
      id: '3',
      proposalId: 'REQ-2024-1003',
      title: 'Facility Expansion',
      requestor: 'Mike Chen',
      amount: 380000,
      department: 'Operations',
      date: '2024-01-17',
      status: 'pending'
    }
  ];

  const [approvals, setApprovals] = useState<ApprovalItem[]>(mockApprovals);

  const handleApprovalAction = useCallback((approvalId: string, action: 'approve' | 'reject' | 'hold') => {
    setApprovals(prev => prev.map(approval => 
      approval.id === approvalId 
        ? { ...approval, status: action === 'approve' ? 'approved' : action === 'reject' ? 'rejected' : 'hold' }
        : approval
    ));

    // Send a message about the action
    const approval = approvals.find(a => a.id === approvalId);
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
      return `You have ${approvals.filter(a => a.status === 'pending').length} pending approvals. I've displayed them above for your review.`;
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

  const currentApproval = approvals[currentApprovalIndex];
  const pendingApprovals = approvals.filter(a => a.status === 'pending');

  return (
    <div className={cn("flex flex-col h-full", className)}>
      {/* Approval Card Display */}
      {showApprovals && pendingApprovals.length > 0 && (
        <div className="bg-gray-50 rounded-lg p-3 mb-3">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            {/* Content */}
            <div className="p-3">
              <div className="flex items-center gap-2 mb-3">
                <ChevronLeft className="w-4 h-4 text-gray-400" />
                <div>
                  <h4 className="font-medium text-gray-900 text-sm">Review Proposals</h4>
                  <p className="text-xs text-gray-500">
                    {pendingApprovals.length} pending proposals
                  </p>
                </div>
              </div>

              {/* Navigation */}
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs text-gray-500">
                  {currentApprovalIndex + 1} of {approvals.length}
                </span>
                <div className="flex gap-1">
                  <button
                    onClick={() => setCurrentApprovalIndex(Math.max(0, currentApprovalIndex - 1))}
                    disabled={currentApprovalIndex === 0}
                    className="p-0.5 rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="w-3 h-3 text-gray-400" />
                  </button>
                  <button
                    onClick={() => setCurrentApprovalIndex(Math.min(approvals.length - 1, currentApprovalIndex + 1))}
                    disabled={currentApprovalIndex === approvals.length - 1}
                    className="p-0.5 rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ChevronRight className="w-3 h-3 text-gray-400" />
                  </button>
                </div>
              </div>

              {/* Current Approval Details */}
              <div className="mb-3">
                <h4 className="font-medium text-sm mb-0.5">
                  {currentApproval.title} - {currentApproval.proposalId}
                </h4>
                <p className="text-xs text-gray-600">{currentApproval.requestor}</p>
              </div>

              {/* Action Buttons */}
              {currentApproval.status === 'pending' && (
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    onClick={() => handleApprovalAction(currentApproval.id, 'approve')}
                    className="flex items-center justify-center gap-1 px-3 py-1.5 bg-green-500 text-white rounded text-xs hover:bg-green-600 transition-colors"
                  >
                    <Check className="w-3 h-3" />
                    Approve
                  </button>
                  <button
                    onClick={() => handleApprovalAction(currentApproval.id, 'hold')}
                    className="flex items-center justify-center gap-1 px-3 py-1.5 bg-orange-500 text-white rounded text-xs hover:bg-orange-600 transition-colors"
                  >
                    <Clock className="w-3 h-3" />
                    Hold
                  </button>
                  <button
                    onClick={() => handleApprovalAction(currentApproval.id, 'reject')}
                    className="flex items-center justify-center gap-1 px-3 py-1.5 bg-red-500 text-white rounded text-xs hover:bg-red-600 transition-colors"
                  >
                    <X className="w-3 h-3" />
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
                    className="flex items-center justify-center gap-1 px-3 py-1.5 bg-blue-500 text-white rounded text-xs hover:bg-blue-600 transition-colors"
                  >
                    <Eye className="w-3 h-3" />
                    View Details
                  </button>
                </div>
              )}

              {/* Status Badge for non-pending items */}
              {currentApproval.status !== 'pending' && (
                <div className="flex justify-center">
                  <span className={cn(
                    "px-3 py-1 rounded-full text-xs font-medium",
                    currentApproval.status === 'approved' && "bg-green-100 text-green-800",
                    currentApproval.status === 'rejected' && "bg-red-100 text-red-800",
                    currentApproval.status === 'hold' && "bg-orange-100 text-orange-800"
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