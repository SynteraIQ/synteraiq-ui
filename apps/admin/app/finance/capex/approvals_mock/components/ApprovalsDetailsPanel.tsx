'use client';

import React from 'react';
import { Button } from '@synteraiq/design-system';
import { 
  Check, 
  X, 
  Pause, 
  Clock, 
  User, 
  Building2,
  Calendar,
  ChevronRight,
  AlertCircle,
  CheckCircle,
  XCircle,
  PauseCircle
} from 'lucide-react';

interface ApprovalsDetailsPanelProps {
  approval: any;
  onClose?: () => void;
}

export function ApprovalsDetailsPanel({ approval, onClose }: ApprovalsDetailsPanelProps) {
  const getStageIcon = (status: string) => {
    switch(status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'in_progress':
        return <Clock className="h-4 w-4 text-orange-600" />;
      case 'on_hold':
        return <PauseCircle className="h-4 w-4 text-yellow-600" />;
      case 'rejected':
        return <XCircle className="h-4 w-4 text-red-600" />;
      default:
        return <div className="h-4 w-4 rounded-full border-2 border-gray-300" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'completed':
        return 'text-green-600 bg-green-50 dark:bg-green-900/30';
      case 'in_progress':
        return 'text-orange-600 bg-orange-50 dark:bg-orange-900/30';
      case 'on_hold':
        return 'text-yellow-600 bg-yellow-50 dark:bg-yellow-900/30';
      case 'rejected':
        return 'text-red-600 bg-red-50 dark:bg-red-900/30';
      default:
        return 'text-gray-400 bg-gray-50 dark:bg-gray-900/30';
    }
  };

  return (
    <div className="space-y-4">
      {/* Approval Header */}
      <div className="space-y-3">
        <div className="flex items-start justify-between">
          <div>
            <h4 className="text-sm font-semibold text-foreground">
              {approval.id}
            </h4>
            <p className="text-xs text-muted-foreground mt-1">
              {approval.proposal_name}
            </p>
          </div>
          <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${
            approval.status === 'pending' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
            approval.status === 'on_hold' ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400' :
            approval.status === 'approved' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
            approval.status === 'rejected' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
            'bg-gray-100 text-gray-700'
          }`}>
            {approval.status.replace('_', ' ')}
          </span>
        </div>

        {/* Key Details */}
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div>
            <p className="text-muted-foreground">Amount</p>
            <p className="font-semibold text-foreground text-sm">{approval.amount}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Days Pending</p>
            <p className="font-semibold text-foreground text-sm">{approval.days_pending} days</p>
          </div>
          <div>
            <p className="text-muted-foreground">Requester</p>
            <p className="font-medium text-foreground flex items-center gap-1">
              <User className="h-3 w-3" />
              {approval.requester}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">Department</p>
            <p className="font-medium text-foreground flex items-center gap-1">
              <Building2 className="h-3 w-3" />
              {approval.department}
            </p>
          </div>
        </div>

        {/* Urgency Alert */}
        {approval.urgency === 'critical' && (
          <div className="flex items-center gap-2 p-2 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-900 rounded-lg">
            <AlertCircle className="h-4 w-4 text-red-600" />
            <span className="text-xs font-medium text-red-600">
              Critical - Requires immediate attention
            </span>
          </div>
        )}
      </div>

      {/* Workflow Steps */}
      <div>
        <h5 className="text-xs font-semibold text-foreground mb-3">Approval Workflow</h5>
        <div className="space-y-3">
          {approval.workflow_steps.map((step: any, index: number) => (
            <div key={index} className="relative">
              {/* Connector Line */}
              {index < approval.workflow_steps.length - 1 && (
                <div className={`absolute left-2 top-8 w-0.5 h-8 ${
                  step.status === 'completed' ? 'bg-green-300' : 'bg-gray-200'
                }`} />
              )}
              
              {/* Step */}
              <div className={`flex items-start gap-3 p-2 rounded-lg ${
                step.status === 'in_progress' ? 'bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-900' : ''
              }`}>
                <div className="mt-0.5">
                  {getStageIcon(step.status)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium text-foreground">{step.name}</p>
                    {step.date && (
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {step.date}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {step.approver}
                  </p>
                  {step.notes && (
                    <p className="text-xs text-muted-foreground mt-2 italic">
                      "{step.notes}"
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Actions (if pending) */}
      {approval.status === 'pending' && (
        <div className="pt-3 border-t space-y-2">
          <p className="text-xs font-medium text-muted-foreground mb-2">Quick Actions</p>
          <Button 
            size="sm" 
            className="w-full bg-green-600 hover:bg-green-700 text-white"
          >
            <Check className="h-3 w-3 mr-1" />
            Approve
          </Button>
          <Button 
            size="sm" 
            variant="destructive"
            className="w-full"
          >
            <X className="h-3 w-3 mr-1" />
            Reject
          </Button>
          <Button 
            size="sm" 
            variant="outline"
            className="w-full border-orange-300 text-orange-700 hover:bg-orange-50"
          >
            <Pause className="h-3 w-3 mr-1" />
            Put on Hold
          </Button>
        </div>
      )}

      {/* Hold Reason */}
      {approval.status === 'on_hold' && approval.hold_reason && (
        <div className="p-3 bg-yellow-50 dark:bg-yellow-900/30 border border-yellow-200 dark:border-yellow-900 rounded-lg">
          <p className="text-xs font-medium text-yellow-700 dark:text-yellow-400 mb-1">On Hold</p>
          <p className="text-xs text-yellow-600 dark:text-yellow-500">
            {approval.hold_reason}
          </p>
        </div>
      )}

      {/* Rejection Reason */}
      {approval.status === 'rejected' && approval.rejection_reason && (
        <div className="p-3 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-900 rounded-lg">
          <p className="text-xs font-medium text-red-700 dark:text-red-400 mb-1">Rejected</p>
          <p className="text-xs text-red-600 dark:text-red-500">
            {approval.rejection_reason}
          </p>
        </div>
      )}

      {/* View Full Details Link */}
      <div className="pt-3 border-t">
        <button className="w-full text-xs text-primary hover:text-primary/80 font-medium flex items-center justify-center gap-1">
          View Full Proposal Details
          <ChevronRight className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
}