'use client';

import { Flow, FlowHeader } from '@synteraiq/design-system';
import React, { useState } from 'react';
import { navigationFlowOptions } from '../../../shared/flows/NavigationFlow';
import { CheckCircle, Zap, ArrowLeft, List } from 'lucide-react';
import { ProposalsReviewFlow } from './ProposalsReviewFlow';
import { HoldFlow } from './HoldFlow';
import { Approval } from '../types';
import { getToken } from '../../../lib/api';
import { env } from '@/config/env';
import { toast } from 'sonner';
import { STATUS } from '@synteraiq/design-system/components/StatusBadge/StatusBadge';
import { useFetchApprovals } from '../../../shared/fetch/useFetchApprovals';
import { useRouter } from 'next/navigation';

export default function AssistantFlow() {
  const [currentView, setCurrentView] = useState<'main' | 'quickActions' | 'review' | 'hold'>('main');
  const [holdApproval, setHoldApproval] = useState<Approval | null>(null);
  
  const { data: approvals = [], isLoading, refetch } = useFetchApprovals();

  const router = useRouter();
  const pendingApprovalsCount = approvals.filter(a => a.status === STATUS.pending).length;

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
        // Refetch data to update the list
        refetch();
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
    try {
      console.log('Schedule meeting for:', approval);
      toast.info('Meeting scheduling functionality coming soon');
    } catch (error) {
      // If context is not available, fall back to toast
    }
  };

  const handleSendEmail = (approval: Approval) => {
    try {
      console.log('Send email for:', approval);
      toast.info('Email functionality coming soon');
    
    } catch (error) {
      // If context is not available, fall back to toast
    }
  };

  const handleRequestMoreInfo = (approval: Approval) => {
    try {
      console.log('Request more info for:', approval);
      toast.info('Information request functionality coming soon');
    } catch (error) {
      // If context is not available, fall back to toast
    }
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
        refetch();
      } else {
        throw new Error('Failed to reject');
      }
    } catch (error) {
      toast.error('Failed to reject proposal');
    }
  };

  const handleViewDetails = (approval: Approval) => {
    // Navigate to proposal details or open modal
    router.push(`/approvals/${approval.id}`);
    console.log('View details for:', approval);
   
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