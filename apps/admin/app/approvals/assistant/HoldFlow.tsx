'use client';

import React from 'react';
import { ArrowLeft, Calendar, Mail, FileText } from 'lucide-react';
import { Flow } from '@synteraiq/design-system';
import { Approval } from '../types';

interface HoldFlowProps {
  approval: Approval;
  onBack?: () => void;
  onScheduleMeeting?: (approval: Approval) => void;
  onSendEmail?: (approval: Approval) => void;
  onRequestMoreInfo?: (approval: Approval) => void;
}

export function HoldFlow({ 
  approval, 
  onBack, 
  onScheduleMeeting, 
  onSendEmail, 
  onRequestMoreInfo 
}: HoldFlowProps) {
  const flowOptions = [
    {
      title: 'Schedule a Meeting',
      description: 'Set up a review meeting with the requester',
      icon: <Calendar />,
      gradient: 'bg-gradient-to-r from-blue-500 to-blue-600',
      onClick: () => onScheduleMeeting?.(approval)
    },
    {
      title: 'Follow-up ',
      description: 'Send a follow-up email for clarification',
      icon: <Mail />,
      gradient: 'bg-gradient-to-r from-purple-500 to-purple-600',
      onClick: () => onSendEmail?.(approval)
    },
    {
      title: 'Ask information',
      description: 'Request additional details and documentation',
      icon: <FileText />,
      gradient: 'bg-gradient-to-r from-orange-500 to-orange-600',
      onClick: () => onRequestMoreInfo?.(approval)
    }
  ];

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      {/* Custom Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center space-x-3 mb-3">
          <button
            onClick={onBack}
            type='button'
            className="flex items-center text-sm font-medium"
          >
            <ArrowLeft className="w-4 h-4 mr-1" />
            
          </button>
          <h2 className="text-lg font-semibold text-gray-900">Review Approvals</h2>
        </div>
        <div className="space-y-1">
          <div className="text-sm font-medium text-gray-900">
            {approval.proposal_name}
          </div>
          <div className="text-xs text-gray-500">
            ID: {approval.id.substring(0, 8)}...
          </div>
          <div className="text-sm text-orange-600 font-medium">
            This proposal has been put on hold
          </div>
        </div>
      </div>

      <div className="p-4">
        <div className="mb-6">
          <p className="text-gray-700 text-sm">What would you like to do next?</p>
        </div>

        <Flow options={flowOptions} />
      </div>
    </div>
  );
}