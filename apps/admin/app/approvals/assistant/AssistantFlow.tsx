'use client';

import { Flow, FlowHeader } from '@synteraiq/design-system';
import React, { useState, useEffect } from 'react';
import { navigationFlowOptions } from '../../../shared/flows/NavigationFlow';
import { CheckCircle, Zap, ArrowLeft, List } from 'lucide-react';
import { ProposalsReviewFlow } from './ProposalsReviewFlow';
import { HoldFlow } from './HoldFlow';
import { Approval } from '../types';
import { getToken } from '../../../lib/api';
import { env } from '@/config/env';
import { toast } from 'sonner';
import { STATUS } from '@synteraiq/design-system/components/StatusBadge/StatusBadge';

export default function AssistantFlow() {
  const [currentView, setCurrentView] = useState<'main' | 'quickActions' | 'review' | 'hold'>('main');
  const [approvals, setApprovals] = useState<Approval[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [holdApproval, setHoldApproval] = useState<Approval | null>(null);

  console.log('Current view:', approvals);
  const pendingApprovalsCount = approvals.filter(a => a.status === STATUS.pending).length;
  // Fetch pending approvals for review
  const fetchPendingApprovals = async () => {
    try {
      setIsLoading(true);
      const token = await getToken();
      
      if (!token) {
        toast.error('Authentication required');
        return;
      }

      const response = await fetch(`${env.API_URL}/approvals/requests`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch approvals');
      }

      console.log('Fetched approvals:', response);
      const data = await response.json();
      setApprovals(data || []);
    } catch (error) {
      console.error('Error fetching approvals:', error);
      toast.error('Failed to load approvals');
      setApprovals([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingApprovals();
    
  }, []);

  const initialOptions = [
    pendingApprovalsCount > 0 ? {
      title: 'Review proposals',
      description: pendingApprovalsCount + ' pending proposals waiting for your review',
      icon: <CheckCircle />,
      gradient: 'bg-gradient-to-br from-gray-500 to-gray-600',
      onClick: () => setCurrentView('review')
    } : {
      title: 'No pending proposals',
      description: 'You have no pending proposals to review at this time',
      icon: <CheckCircle />,
      gradient: 'bg-gradient-to-br from-gray-300 to-gray-400',
      disabled: true
    },
    
    {
      title: 'List',
      description: 'See all approvals',
      gradient: 'bg-gradient-to-br from-green-500 to-green-600',
      icon: <List />,
      href: '/approvals/list'
    },
    {
      title: 'Quick Actions',
      description: 'Access frequently used actions and shortcuts',
      icon: <Zap />,
      gradient: 'bg-gradient-to-br from-blue-500 to-blue-600',
      onClick: () => setCurrentView('quickActions')
    }
  ];

  // Action handlers for proposal review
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
        // Remove from current list
        setApprovals(prev => prev.filter(a => a.id !== approval.id));
      } else {
        throw new Error('Failed to approve');
      }
    } catch (error) {
      toast.error('Failed to approve proposal');
    }
  };

  const handleHold = async (approval: Approval) => {
   if (await handleCompleteHold(approval)) {
      setHoldApproval(approval);
      setCurrentView('hold');
   }
  };

  const handleCompleteHold = async (approval: Approval): Promise<boolean> => {
    
    
    try {
      // const token = await getToken();
      // const response = await fetch(`${env.API_URL}/approvals/requests/${approval.id}/hold`, {
      //   method: 'POST',
      //   headers: {
      //     'Authorization': `Bearer ${token}`,
      //     'Content-Type': 'application/json',
      //   },
      // });
      const response = { ok: true }; // Mock response for testing

      if (response.ok) {
        toast.success(`Proposal put on hold`);
        setApprovals(prev => prev.filter(a => a.id !== approval.id));
        setCurrentView('review');
        setHoldApproval(null);
        return true;
      } else {
        throw new Error('Failed to hold');
      }
    } catch (error) {
      toast.error('Failed to hold proposal');
    }
    return false;
  };

  const handleScheduleMeeting = (approval: Approval) => {
    console.log('Schedule meeting for:', approval);
    toast.info('Meeting scheduling functionality coming soon');
  };

  const handleSendEmail = (approval: Approval) => {
    console.log('Send email for:', approval);
    toast.info('Email functionality coming soon');
  };

  const handleRequestMoreInfo = (approval: Approval) => {
    console.log('Request more info for:', approval);
    toast.info('Information request functionality coming soon');
  };

  const handleBackFromHold = () => {
    setCurrentView('review');
    setHoldApproval(null);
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
        setApprovals(prev => prev.filter(a => a.id !== approval.id));
      } else {
        throw new Error('Failed to reject');
      }
    } catch (error) {
      toast.error('Failed to reject proposal');
    }
  };

  const handleViewDetails = (approval: Approval) => {
    // Navigate to proposal details or open modal
    console.log('View details for:', approval);
    toast.info('View details functionality coming soon');
  };

  if (currentView === 'hold' && holdApproval) {
    return (
      <div className="space-y-3">
        <HoldFlow
          approval={holdApproval}
          onBack={handleBackFromHold}
          onScheduleMeeting={handleScheduleMeeting}
          onSendEmail={handleSendEmail}
          onRequestMoreInfo={handleRequestMoreInfo}
        />
      </div>
    );
  }

  if (currentView === 'review') {
    return (
      <div className="space-y-3">
        <FlowHeader 
          title='Review Proposals' 
          description={isLoading ? 'Loading proposals...' : `${approvals.length} pending proposals`}
          leftAction={
            <button
              onClick={() => setCurrentView('main')}
              className="p-1 hover:bg-gray-100 rounded-full transition-colors"
            >
              <ArrowLeft className="w-4 h-4 text-gray-600" />
            </button>
          }
        />
        <ProposalsReviewFlow
          approvals={approvals}
          onApprove={handleApprove}
          onHold={handleHold}
          onReject={handleReject}
          onViewDetails={handleViewDetails}
        />
      </div>
    );
  }

  if (currentView === 'quickActions') {
    return (
      <div className="space-y-3">
        <FlowHeader 
          title='Quick Actions' 
          description='Choose an option to get started'
          leftAction={
            <button
              onClick={() => setCurrentView('main')}
              className="p-1 hover:bg-gray-100 rounded-full transition-colors"
            >
              <ArrowLeft className="w-4 h-4 text-gray-600" />
            </button>
          }
        />
        <Flow options={navigationFlowOptions} />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <FlowHeader title='Approvals Assistant' description='How can I help you today?' />
      <Flow options={initialOptions} />
    </div>
  );
}