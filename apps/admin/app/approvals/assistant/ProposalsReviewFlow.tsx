'use client';

import React, { useState } from 'react';
import { Button } from '@synteraiq/design-system';
import { Check, Pause, X, Eye, ChevronLeft, ChevronRight } from 'lucide-react';
import { Approval } from '../types';

interface ProposalsReviewFlowProps {
  approvals: Approval[];
  onApprove?: (approval: Approval) => void;
  onHold?: (approval: Approval) => void;
  onReject?: (approval: Approval) => void;
  onViewDetails?: (approval: Approval) => void;
}

export function ProposalsReviewFlow({ 
  approvals, 
  onApprove, 
  onHold, 
  onReject, 
  onViewDetails 
}: ProposalsReviewFlowProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  
  // Filter to only pending approvals
  const pendingApprovals = approvals.filter(approval => approval.status === 'pending_approval');
  
  if (pendingApprovals.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Check className="w-8 h-8 text-green-600" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">All caught up!</h3>
        <p className="text-gray-600">No pending proposals to review right now.</p>
      </div>
    );
  }

  const currentApproval = pendingApprovals[currentIndex];
  const hasNext = currentIndex < pendingApprovals.length - 1;
  const hasPrevious = currentIndex > 0;

  const handleNext = () => {
    if (hasNext) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (hasPrevious) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const handleAction = (action: 'approve' | 'hold' | 'reject' | 'view', approval: Approval) => {
    switch (action) {
      case 'approve':
        onApprove?.(approval);
        break;
      case 'hold':
        onHold?.(approval);
        break;
      case 'reject':
        onReject?.(approval);
        break;
      case 'view':
        onViewDetails?.(approval);
        break;
    }
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      {/* Header with navigation */}
      <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-600">
            {currentIndex + 1} of {pendingApprovals.length}
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={handlePrevious}
              disabled={!hasPrevious}
              className="p-1 h-8 w-8"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleNext}
              disabled={!hasNext}
              className="p-1 h-8 w-8"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Proposal Content */}
      <div className="p-4">
        <div className="mb-4">
          <div className="text-sm font-medium text-gray-900 mb-1">
            {currentApproval.id}
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-1">
            {currentApproval.proposal_name}
          </h3>
          <p className="text-sm text-gray-600">
            {currentApproval.requester_name}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2">
          <Button
            onClick={() => handleAction('approve', currentApproval)}
            className="bg-green-600 hover:bg-green-700 text-white font-medium"
          >
            <Check className="w-4 h-4 mr-2" />
            Approve
          </Button>
          <Button
            onClick={() => handleAction('hold', currentApproval)}
            className="bg-orange-500 hover:bg-orange-600 text-white font-medium"
          >
            <Pause className="w-4 h-4 mr-2" />
            Hold
          </Button>
          <Button
            onClick={() => handleAction('reject', currentApproval)}
            className="bg-red-600 hover:bg-red-700 text-white font-medium"
            variant="destructive"
          >
            <X className="w-4 h-4 mr-2" />
            Reject
          </Button>
          <Button
            onClick={() => handleAction('view', currentApproval)}
            variant="outline"
            className="border-blue-200 text-blue-600 hover:bg-blue-50"
          >
            <Eye className="w-4 h-4 mr-2" />
            View Details
          </Button>
        </div>
      </div>
    </div>
  );
}