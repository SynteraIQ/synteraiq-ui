'use client';

import { Flow, FlowHeader } from '@synteraiq/design-system';
import React, { useState } from 'react';
import { navigationFlowOptions } from '../../../shared/flows/NavigationFlow';
import { CheckCircle, Zap, ArrowLeft, List } from 'lucide-react';
import { ProposalsReviewFlow } from './ProposalsReviewFlow';
import { Approval } from '../types';
import { getToken } from '../../../lib/api';
import { env } from '@/config/env';
import { toast } from 'sonner';
import { STATUS } from '@synteraiq/design-system/components/StatusBadge/StatusBadge';
import { useFetchApprovals } from '@/shared/fetch/useFetchApprovals';
import { useRouter } from 'next/navigation';
import { useAIPopup } from '@synteraiq/design-system';

export default function AssistantFlow({ showListOption = true }: { showListOption?: boolean }) {
  const [currentView, setCurrentView] = useState<'main' | 'quickActions' | 'review' | 'hold'>('main');
  
  const { data: approvals = [], isLoading, refetch } = useFetchApprovals();
  const { appendMessage, sendMessage } = useAIPopup();

  const router = useRouter();
  const pendingApprovalsCount = approvals.filter(a => a.status === STATUS.pending_approval).length;

  const initialOptions = [
    showListOption ? {
      title: 'List',
      description: 'See all approvals',
      gradient: 'bg-gradient-to-br from-green-500 to-green-600',
      icon: <List />,
      href: '/approvals/list'
    } : {
       title: 'Go back',
      description: 'Go back to Approvals Page',
      gradient: 'bg-gradient-to-br from-green-500 to-green-600',
      icon: <ArrowLeft />,
      href: '/approvals'
    },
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
      appendMessage(`Approve the proposal named ${approval.proposal_name} with ID ${approval.id}.`, 'user');
      const token = await getToken();
      const response = await fetch(`${env.API_URL}/approvals/requests/${approval.id}/approve`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        appendMessage(`Proposal ${approval.proposal_name} approved`);
        // Refetch data to update the list
        refetch();
      } else {
        throw new Error('Failed to approve');
      }
    } catch (error) {
      appendMessage(`Failed to approve proposal ${approval.proposal_name}`);
      console.error('Error approving proposal:', error);
    }
  };

  const handleHold = async (approval: Approval) => {
    try {
      appendMessage(`Put on hold the proposal named ${approval.proposal_name} with ID ${approval.id}.`, 'user');
      const token = await getToken();
      const response = await fetch(`${env.API_URL}/approvals/requests/${approval.id}/hold`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      if (response.ok) {
        appendMessage(`Proposal ${approval.proposal_name} put on hold`);
        // Refetch data to update the list
        refetch();
      } else {
        throw new Error('Failed to put on hold');
      }
    } catch (error) {
      appendMessage(`Failed to put proposal ${approval.proposal_name} on hold`);
      console.error('Error putting proposal on hold:', error);
    }
  };

  const handleReject = async (approval: Approval) => {
    try {
      appendMessage(`Reject the proposal named ${approval.proposal_name} with ID ${approval.id}.`, 'user');

      const token = await getToken();
      const response = await fetch(`${env.API_URL}/approvals/requests/${approval.id}/reject`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        appendMessage(`Proposal ${approval.proposal_name} rejected`);
        refetch();
      } else {
        throw new Error('Failed to reject');
      }
    } catch (error) {
      appendMessage('Failed to reject proposal');
    }
  };

  const handleViewDetails = (approval: Approval) => {
    // Navigate to proposal details or open modal
    router.push(`/approvals/${approval.id}`);
    console.log('View details for:', approval);
   
  };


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