'use client';

import React from 'react';
import { Card } from '.';
import { Badge } from '.';
import { CheckCircle, Clock, XCircle, AlertTriangle, ArrowRight } from 'lucide-react';
import { cn } from '../utils';

interface WorkflowStep {
  id: string;
  name: string;
  status: 'completed' | 'current' | 'pending' | 'rejected' | 'cancelled';
  date?: string;
  approver?: string;
  comments?: string;
}

interface WorkflowStatusProps {
  proposalName: string;
  currentStatus: string;
  steps: WorkflowStep[];
  className?: string;
}

export function WorkflowStatus({ proposalName, currentStatus, steps, className }: WorkflowStatusProps) {
  const getStepIcon = (status: WorkflowStep['status']) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'current':
        return <Clock className="w-4 h-4 text-blue-600" />;
      case 'rejected':
        return <XCircle className="w-4 h-4 text-red-600" />;
      case 'cancelled':
        return <AlertTriangle className="w-4 h-4 text-orange-600" />;
      default:
        return <Clock className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getStepColor = (status: WorkflowStep['status']) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 border-green-300 text-green-800';
      case 'current':
        return 'bg-blue-100 border-blue-300 text-blue-800';
      case 'rejected':
        return 'bg-red-100 border-red-300 text-red-800';
      case 'cancelled':
        return 'bg-orange-100 border-orange-300 text-orange-800';
      default:
        return 'bg-muted border-muted-foreground/20 text-muted-foreground';
    }
  };

  const getStatusBadgeVariant = (status: string) => {
    const statusLower = status.toLowerCase();
    if (statusLower.includes('approved') || statusLower.includes('completed')) {
      return 'default' as const;
    } else if (statusLower.includes('pending') || statusLower.includes('review')) {
      return 'secondary' as const;
    } else if (statusLower.includes('rejected') || statusLower.includes('cancelled')) {
      return 'destructive' as const;
    }
    return 'outline' as const;
  };

  return (
    <Card className={cn("p-4 space-y-4", className)}>
      {/* Header */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold">Proposal Approval Status</h3>
          <Badge variant={getStatusBadgeVariant(currentStatus)} className="text-xs">
            {currentStatus}
          </Badge>
        </div>
        <p className="text-xs text-muted-foreground">{proposalName}</p>
      </div>

      {/* Horizontal Approval Steps */}
      <div className="space-y-3">
        <div className="flex items-center justify-between overflow-x-auto pb-2">
          {steps.map((step, index) => (
            <React.Fragment key={step.id}>
              {/* Step */}
              <div className="flex flex-col items-center min-w-0 flex-shrink-0">
                <div 
                  className={cn(
                    "flex items-center justify-center w-8 h-8 rounded-full border-2 mb-1",
                    getStepColor(step.status)
                  )}
                >
                  {getStepIcon(step.status)}
                </div>
                <div className="text-center">
                  <p className={cn(
                    "text-xs font-medium",
                    step.status === 'current' ? 'text-blue-600' :
                    step.status === 'completed' ? 'text-green-600' :
                    step.status === 'rejected' ? 'text-red-600' :
                    step.status === 'cancelled' ? 'text-orange-600' :
                    'text-muted-foreground'
                  )}>
                    {step.name}
                  </p>
                  {step.date && (
                    <p className="text-xs text-muted-foreground mt-1">{step.date}</p>
                  )}
                  {step.approver && (
                    <p className="text-xs text-muted-foreground">{step.approver}</p>
                  )}
                </div>
              </div>

              {/* Connector Arrow */}
              {index < steps.length - 1 && (
                <div className="flex items-center px-2">
                  <ArrowRight className={cn(
                    "w-4 h-4",
                    step.status === 'completed' ? 'text-green-400' : 'text-muted-foreground'
                  )} />
                </div>
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Current Step Details */}
        {(() => {
          const currentStep = steps.find(s => s.status === 'current');
          if (currentStep?.comments) {
            return (
              <div className="bg-blue-50 p-3 rounded-lg">
                <p className="text-xs font-medium text-blue-800 mb-1">Current Step: {currentStep.name}</p>
                <p className="text-xs text-blue-700">{currentStep.comments}</p>
              </div>
            );
          }
          return null;
        })()}
      </div>

      {/* Summary */}
      <div className="text-xs text-muted-foreground text-center pt-2 border-t">
        {steps.filter(s => s.status === 'completed').length} of {steps.length} approval steps completed
      </div>
    </Card>
  );
}