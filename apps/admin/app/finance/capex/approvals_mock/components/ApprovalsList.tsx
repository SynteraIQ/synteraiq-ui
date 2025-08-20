'use client';

import React from 'react';
import { Card } from '@synteraiq/design-system';
import { 
  Check, 
  X, 
  Pause, 
  ChevronRight,
  Clock,
  AlertCircle,
  User,
  Building2
} from 'lucide-react';

interface ApprovalsListProps {
  approvals: any[];
  onApprovalClick?: (approval: any) => void;
  onApprove?: (approval: any) => void;
  onReject?: (approval: any) => void;
  onHold?: (approval: any) => void;
}

export function ApprovalsList({ 
  approvals, 
  onApprovalClick,
  onApprove,
  onReject,
  onHold
}: ApprovalsListProps) {
  const pendingApprovals = approvals.filter(a => a.status === 'pending');

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-foreground">
          Pending Approvals ({pendingApprovals.length})
        </h3>
        <button className="text-xs text-primary hover:underline">
          View all →
        </button>
      </div>

      {pendingApprovals.length === 0 ? (
        <Card className="p-6 text-center">
          <div className="flex flex-col items-center gap-3">
            <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
              <Check className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">All caught up!</p>
              <p className="text-xs text-muted-foreground mt-1">
                No pending approvals at the moment
              </p>
            </div>
          </div>
        </Card>
      ) : (
        <div className="space-y-2">
          {pendingApprovals.map((approval) => (
            <Card 
              key={approval.id} 
              className="p-3 hover:bg-muted/30 transition-colors cursor-pointer"
              onClick={() => onApprovalClick?.(approval)}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  {/* Urgency Indicator */}
                  {approval.urgency === 'critical' && (
                    <div className="flex items-center gap-1 mb-1">
                      <AlertCircle className="h-3 w-3 text-red-500" />
                      <span className="text-xs font-medium text-red-500">Critical</span>
                    </div>
                  )}
                  
                  {/* Approval Info */}
                  <div className="flex items-start gap-3">
                    <div className="flex-1">
                      <h4 className="text-sm font-medium text-foreground truncate">
                        {approval.proposal_name}
                      </h4>
                      <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <User className="h-3 w-3" />
                          {approval.requester}
                        </span>
                        <span className="flex items-center gap-1">
                          <Building2 className="h-3 w-3" />
                          {approval.department}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 mt-2">
                        <span className="text-sm font-semibold text-primary">
                          {approval.amount}
                        </span>
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {approval.days_pending} days pending
                        </span>
                      </div>
                    </div>

                    {/* Stage Badge */}
                    <div className="flex flex-col items-end gap-2">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        approval.urgency === 'critical' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
                        approval.urgency === 'high' ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400' :
                        'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                      }`}>
                        {approval.current_stage}
                      </span>
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    </div>
                  </div>

                  {/* Inline Actions */}
                  <div className="flex items-center gap-2 mt-3 pt-3 border-t">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onApprove?.(approval);
                      }}
                      className="flex items-center gap-1 px-3 py-1.5 text-xs bg-green-100 hover:bg-green-200 dark:bg-green-900/30 dark:hover:bg-green-900/50 text-green-700 dark:text-green-400 rounded-full transition-colors"
                    >
                      <Check className="h-3 w-3" />
                      Approve
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onReject?.(approval);
                      }}
                      className="flex items-center gap-1 px-3 py-1.5 text-xs bg-red-100 hover:bg-red-200 dark:bg-red-900/30 dark:hover:bg-red-900/50 text-red-700 dark:text-red-400 rounded-full transition-colors"
                    >
                      <X className="h-3 w-3" />
                      Reject
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onHold?.(approval);
                      }}
                      className="flex items-center gap-1 px-3 py-1.5 text-xs bg-orange-100 hover:bg-orange-200 dark:bg-orange-900/30 dark:hover:bg-orange-900/50 text-orange-700 dark:text-orange-400 rounded-full transition-colors"
                    >
                      <Pause className="h-3 w-3" />
                      Hold
                    </button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Load More */}
      {pendingApprovals.length > 5 && (
        <div className="text-center pt-2">
          <button className="text-xs text-primary hover:underline">
            Show {pendingApprovals.length - 5} more approvals
          </button>
        </div>
      )}
    </div>
  );
}