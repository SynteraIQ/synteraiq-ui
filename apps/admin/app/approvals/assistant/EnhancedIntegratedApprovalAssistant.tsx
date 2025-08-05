'use client';

/**
 * EnhancedIntegratedApprovalAssistant
 * 
 * Main approval assistant component that provides:
 * - Chat interface for approval-related queries
 * - Direct flow navigation to review proposals
 * - Integrated approval actions (approve, hold, reject, view details)
 * - Hold flow with options to schedule meetings, send emails, or request info
 * - Real-time data integration with approval API
 */

import React, { useState, useCallback, useEffect } from 'react';
import { AIMessages, AIBottom, FlowCard } from '@synteraiq/design-system';
import { cn } from '@synteraiq/utils';
import { Clock, FileCheck, TrendingUp, Check, X, Pause, Eye, Calendar, Mail, FileText, ArrowLeft, List, Zap, ChevronLeft, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';
import { useFetchApprovals } from '../../../shared/fetch/useFetchApprovals';
import { Approval } from '../types';
import { getToken } from '../../../lib/api';
import { env } from '@/config/env';
import { STATUS } from '@synteraiq/design-system/components/StatusBadge/StatusBadge';
import { useRouter } from 'next/navigation';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: string;
  actions?: ApprovalAction[];
}

interface ApprovalAction {
  type: 'approve' | 'hold' | 'reject' | 'view';
  approvalId: string;
  approvalName: string;
}

export default function EnhancedIntegratedApprovalAssistant() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showActions, setShowActions] = useState(true);
  const [currentApprovalIndex, setCurrentApprovalIndex] = useState(0);
  const [viewMode, setViewMode] = useState<'chat' | 'review' | 'hold'>('chat');
  const [selectedApproval, setSelectedApproval] = useState<Approval | null>(null);
  
  const router = useRouter();
  const { data: approvals = [], isLoading: isLoadingApprovals, refetch } = useFetchApprovals();
  const pendingApprovals = approvals.filter(a => a.status === STATUS.pending);

  // Initial flow options
  const flowOptions = [
    {
      id: 'review-proposals',
      title: 'Review proposals',
      description: pendingApprovals.length > 0 
        ? `${pendingApprovals.length} pending proposals waiting for your review`
        : 'No pending proposals to review at this time',
      icon: <Clock />,
      gradient: pendingApprovals.length > 0 
        ? 'bg-gradient-to-br from-gray-500 to-gray-600'
        : 'bg-gradient-to-br from-gray-300 to-gray-400',
      onClick: pendingApprovals.length > 0 
        ? () => setViewMode('review')
        : undefined,
      disabled: pendingApprovals.length === 0
    },
    {
      id: 'list',
      title: 'List',
      description: 'See all approvals',
      icon: <List />,
      gradient: 'bg-gradient-to-br from-green-500 to-green-600',
      href: '/approvals/list'
    },
    {
      id: 'quick-actions',
      title: 'Quick Actions',
      description: 'Access frequently used actions and shortcuts',
      icon: <Zap />,
      gradient: 'bg-gradient-to-br from-blue-500 to-blue-600',
      onClick: () => handleSendMessage('Show quick actions')
    }
  ];

  // Mock responses
  const getMockResponse = (message: string): { text: string; showReviewButton?: boolean } => {
    const lowerMessage = message.toLowerCase();
    
    if (lowerMessage.includes('pending approval') || lowerMessage === 'show pending approvals') {
      if (pendingApprovals.length === 0) {
        return { text: '✅ All caught up! You have no pending approvals at this time.' };
      }
      
      let response = `You have ${pendingApprovals.length} pending approvals:\n\n`;
      pendingApprovals.forEach((approval, index) => {
        response += `${index + 1}. ${approval.proposal_name} - $${approval.amount?.toLocaleString() || 'N/A'}\n`;
        response += `   • Requester: ${approval.requester_name}\n`;
        response += `   • Department: ${approval.department || 'N/A'}\n`;
        response += `   • Status: ${approval.status}\n\n`;
      });
      
      return { 
        text: response + 'Would you like to review these proposals?',
        showReviewButton: true
      };
    }
    
    if (lowerMessage.includes('approval status') || lowerMessage === 'show approval status') {
      const approved = approvals.filter(a => a.status === 'approved').length;
      const rejected = approvals.filter(a => a.status === 'rejected').length;
      const pending = pendingApprovals.length;
      
      return {
        text: `Approval Status Overview:\n• Total Requests: ${approvals.length}\n• Pending: ${pending} (${Math.round(pending/approvals.length*100)}%)\n• Approved: ${approved} (${Math.round(approved/approvals.length*100)}%)\n• Rejected: ${rejected} (${Math.round(rejected/approvals.length*100)}%)\n• Average approval time: 1.5 days`
      };
    }
    
    if (lowerMessage.includes('approval metric') || lowerMessage === 'show approval metrics') {
      return {
        text: 'Approval Performance Metrics:\n• On-time approval rate: 94%\n• Average processing time: 1.5 days\n• Bottleneck: Director level (2.1 days avg)\n• Fastest approver: Finance Manager (0.8 days)\n• SLA compliance: 96%'
      };
    }
    
    if (lowerMessage.includes('review proposal') || lowerMessage === 'review proposals') {
      // Don't add a message, just switch to review mode
      setTimeout(() => setViewMode('review'), 100);
      return {
        text: '' // Return empty text to avoid adding a message
      };
    }
    
    if (lowerMessage.includes('quick action') || lowerMessage === 'show quick actions') {
      return {
        text: 'Quick Actions:\n• Bulk approve multiple requests\n• Set up approval delegates\n• Configure auto-approval rules\n• Export approval reports\n• Schedule recurring reviews\n\nWhat would you like to do?'
      };
    }
    
    return {
      text: 'I can help you with:\n• Review pending approvals\n• Check approval status\n• View approval metrics\n• Track SLA compliance\n\nWhat would you like to do?'
    };
  };

  // API handlers
  const handleApprove = async (approval: Approval) => {
    try {
      const token = await getToken();
      const response = await fetch(`${env.API_URL}/approvals/requests/${approval.id}/approve`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        toast.success(`Proposal ${approval.proposal_name} approved`);
        refetch();
        
        // Add confirmation message
        const confirmMessage: Message = {
          id: `bot-${Date.now()}`,
          text: `✅ ${approval.proposal_name} has been approved successfully!`,
          sender: 'bot',
          timestamp: new Date().toISOString()
        };
        setMessages(prev => [...prev, confirmMessage]);
        
        // Move to next approval or return to chat
        if (currentApprovalIndex < pendingApprovals.length - 1) {
          setCurrentApprovalIndex(prev => prev + 1);
        } else {
          setViewMode('chat');
          setCurrentApprovalIndex(0);
        }
      } else {
        throw new Error('Failed to approve');
      }
    } catch (error) {
      toast.error('Failed to approve proposal');
    }
  };

  const handleHold = async (approval: Approval) => {
    try {
      const token = await getToken();
      const response = await fetch(`${env.API_URL}/approvals/requests/${approval.id}/hold`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        toast.success(`Proposal put on hold`);
        refetch();
        setSelectedApproval(approval);
        setViewMode('hold');
      } else {
        throw new Error('Failed to hold');
      }
    } catch (error) {
      toast.error('Failed to hold proposal');
    }
  };

  const handleReject = async (approval: Approval) => {
    try {
      const token = await getToken();
      const response = await fetch(`${env.API_URL}/approvals/requests/${approval.id}/reject`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        toast.success(`Proposal ${approval.proposal_name} rejected`);
        refetch();
        
        // Add confirmation message
        const confirmMessage: Message = {
          id: `bot-${Date.now()}`,
          text: `❌ ${approval.proposal_name} has been rejected.`,
          sender: 'bot',
          timestamp: new Date().toISOString()
        };
        setMessages(prev => [...prev, confirmMessage]);
        
        // Move to next approval or return to chat
        if (currentApprovalIndex < pendingApprovals.length - 1) {
          setCurrentApprovalIndex(prev => prev + 1);
        } else {
          setViewMode('chat');
          setCurrentApprovalIndex(0);
        }
      } else {
        throw new Error('Failed to reject');
      }
    } catch (error) {
      toast.error('Failed to reject proposal');
    }
  };

  const handleViewDetails = (approval: Approval) => {
    router.push(`/approvals/${approval.id}`);
  };

  // Hold flow handlers
  const handleScheduleMeeting = (approval: Approval) => {
    toast.info('Meeting scheduling functionality coming soon');
    setViewMode('review');
    setSelectedApproval(null);
  };

  const handleSendEmail = (approval: Approval) => {
    toast.info('Email functionality coming soon');
    setViewMode('review');
    setSelectedApproval(null);
  };

  const handleRequestMoreInfo = (approval: Approval) => {
    toast.info('Information request functionality coming soon');
    setViewMode('review');
    setSelectedApproval(null);
  };

  const handleSendMessage = useCallback(async (text: string) => {
    setShowActions(false);
    
    const userMessage: Message = {
      id: `user-${Date.now()}`,
      text: text,
      sender: 'user',
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    // Simulate API delay
    setTimeout(() => {
      const response = getMockResponse(text);
      
      // Only add message if there's text
      if (response.text) {
        const botMessage: Message = {
          id: `bot-${Date.now()}`,
          text: response.text,
          sender: 'bot',
          timestamp: new Date().toISOString()
        };
        
        setMessages(prev => [...prev, botMessage]);
      }
      
      setIsLoading(false);
    }, 1000);
  }, [pendingApprovals]);

  const getSuggestedActions = (botMessage: string): string[] => {
    const lowerMessage = botMessage.toLowerCase();
    
    if (lowerMessage.includes('pending approval')) {
      return ['Review proposals', 'Show approval details', 'Check my approvals'];
    }
    
    if (lowerMessage.includes('approval status')) {
      return ['Show by department', 'Review SLA status', 'Export approval report'];
    }
    
    if (lowerMessage.includes('metric')) {
      return ['Show details', 'Compare to last month', 'View trends'];
    }
    
    return ['Tell me more', 'Show details', 'What else can you do?'];
  };

  // Render review interface within chat
  const renderReviewInterface = () => {
    if (pendingApprovals.length === 0) {
      return (
        <div className="mx-4 my-3 p-4 bg-gray-50 rounded-lg text-center">
          <Check className="w-8 h-8 text-green-600 mx-auto mb-2" />
          <p className="text-gray-600">No pending approvals</p>
        </div>
      );
    }

    const currentApproval = pendingApprovals[currentApprovalIndex];
    
    return (
      <div className="mx-4 my-3">
        <div className="flex items-center justify-between mb-3">
          <button
            onClick={() => {
              setViewMode('chat');
              setCurrentApprovalIndex(0);
            }}
            className="flex items-center text-xs text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="w-3 h-3 mr-1" />
            Back
          </button>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentApprovalIndex(Math.max(0, currentApprovalIndex - 1))}
              disabled={currentApprovalIndex === 0}
              className="p-1 rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-3 h-3" />
            </button>
            <span className="text-xs text-gray-500">
              {currentApprovalIndex + 1} of {pendingApprovals.length}
            </span>
            <button
              onClick={() => setCurrentApprovalIndex(Math.min(pendingApprovals.length - 1, currentApprovalIndex + 1))}
              disabled={currentApprovalIndex === pendingApprovals.length - 1}
              className="p-1 rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-3 h-3" />
            </button>
          </div>
        </div>
        
        <div className="bg-gray-50 rounded-lg p-3 mb-3">
          <div className="text-xs text-gray-500 mb-1">
            {currentApproval.id}
          </div>
          <h3 className="text-sm font-semibold text-gray-900 mb-1">
            {currentApproval.proposal_name}
          </h3>
          <p className="text-xs text-gray-600">
            {currentApproval.requester_name} • ${currentApproval.amount?.toLocaleString()}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => handleApprove(currentApproval)}
            className="flex items-center justify-center gap-1.5 px-3 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md text-xs font-medium transition-colors"
          >
            <Check className="w-3.5 h-3.5" />
            Approve
          </button>
          <button
            onClick={() => handleHold(currentApproval)}
            className="flex items-center justify-center gap-1.5 px-3 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-md text-xs font-medium transition-colors"
          >
            <Pause className="w-3.5 h-3.5" />
            Hold
          </button>
          <button
            onClick={() => handleReject(currentApproval)}
            className="flex items-center justify-center gap-1.5 px-3 py-2 bg-red-600 hover:bg-red-700 text-white rounded-md text-xs font-medium transition-colors"
          >
            <X className="w-3.5 h-3.5" />
            Reject
          </button>
          <button
            onClick={() => handleViewDetails(currentApproval)}
            className="flex items-center justify-center gap-1.5 px-3 py-2 border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-md text-xs font-medium transition-colors"
          >
            <Eye className="w-3.5 h-3.5" />
            Details
          </button>
        </div>
      </div>
    );
  };

  // Render hold flow interface
  const renderHoldInterface = () => {
    if (!selectedApproval) return null;
    
    return (
      <div className="mx-4 my-3">
        <div className="flex items-center justify-between mb-3">
          <button
            onClick={() => {
              setViewMode('review');
              setSelectedApproval(null);
            }}
            className="flex items-center text-xs text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="w-3 h-3 mr-1" />
            Back to review
          </button>
        </div>
        
        <div className="bg-orange-50 rounded-lg p-3 mb-3">
          <div className="text-xs text-gray-500 mb-1">
            {selectedApproval.id.substring(0, 8)}...
          </div>
          <h3 className="text-sm font-semibold text-gray-900 mb-1">
            {selectedApproval.proposal_name}
          </h3>
          <p className="text-xs text-orange-600 font-medium">
            This proposal has been put on hold
          </p>
        </div>

        <p className="text-xs text-gray-700 mb-3">What would you like to do next?</p>

        <div className="space-y-2">
          <button
            onClick={() => handleScheduleMeeting(selectedApproval)}
            className="w-full flex items-center gap-2 p-2.5 bg-blue-500 hover:bg-blue-600 text-white rounded-md transition-colors"
          >
            <Calendar className="w-4 h-4" />
            <div className="text-left flex-1">
              <div className="text-xs font-medium">Schedule a Meeting</div>
              <div className="text-xs opacity-90">Set up a review meeting</div>
            </div>
          </button>
          
          <button
            onClick={() => handleSendEmail(selectedApproval)}
            className="w-full flex items-center gap-2 p-2.5 bg-purple-500 hover:bg-purple-600 text-white rounded-md transition-colors"
          >
            <Mail className="w-4 h-4" />
            <div className="text-left flex-1">
              <div className="text-xs font-medium">Follow-up</div>
              <div className="text-xs opacity-90">Send email for clarification</div>
            </div>
          </button>
          
          <button
            onClick={() => handleRequestMoreInfo(selectedApproval)}
            className="w-full flex items-center gap-2 p-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-md transition-colors"
          >
            <FileText className="w-4 h-4" />
            <div className="text-left flex-1">
              <div className="text-xs font-medium">Ask information</div>
              <div className="text-xs opacity-90">Request additional details</div>
            </div>
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {viewMode === 'chat' ? (
        <>
          {/* Show initial actions or messages */}
          {messages.length === 0 && showActions ? (
            <div className="flex-1 overflow-y-auto p-4">
              <div className="space-y-3">
                <p className="text-sm text-gray-600 mb-3">What would you like to do?</p>
                {flowOptions.map((option) => (
                  <div
                    key={option.id}
                    onClick={option.onClick}
                    className={option.disabled ? '' : 'cursor-pointer'}
                  >
                    <FlowCard
                      title={option.title}
                      description={option.description}
                      icon={option.icon}
                      href={option.href || '#'}
                      gradient={option.gradient}
                      disabled={option.disabled}
                    />
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col overflow-hidden">
              <AIMessages 
                messages={messages} 
                isLoading={isLoading}
                className="flex-1 overflow-y-auto"
              />
              
              {/* Suggested actions */}
              {!isLoading && messages.length > 0 && messages[messages.length - 1]?.sender === 'bot' && (
                <div className="px-4 py-3 bg-gray-50 border-t border-gray-100">
                  <div className="flex flex-wrap gap-2 justify-start">
                    {getSuggestedActions(messages[messages.length - 1].text).map((action, index) => (
                      <button
                        key={index}
                        onClick={() => handleSendMessage(action)}
                        className="inline-flex items-center px-3 py-1.5 text-xs font-medium text-gray-700 bg-white hover:bg-gray-100 rounded-full transition-colors border border-gray-200 shadow-sm"
                      >
                        {action}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <AIBottom 
            onSendMessage={handleSendMessage}
            isLoading={isLoading}
            placeholder="Ask about approvals, status, or metrics..."
          />
        </>
      ) : viewMode === 'review' ? (
        <div className="flex-1 overflow-y-auto">
          {renderReviewInterface()}
        </div>
      ) : viewMode === 'hold' ? (
        <div className="flex-1 overflow-y-auto">
          {renderHoldInterface()}
        </div>
      ) : null}
    </div>
  );
}