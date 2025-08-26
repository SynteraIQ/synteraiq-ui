'use client';

import { cn } from "@synteraiq/design-system";
import { Check, Clock, User, AlertCircle, ChevronRight } from 'lucide-react';

interface ApprovalLevel {
  level: string;
  name: string;
  required: boolean;
  threshold: number;
}

interface GMRApprovalHierarchyProps {
  hierarchy: ApprovalLevel[];
  currentStep: number;
  amount: number;
  urgency?: 'normal' | 'warning' | 'critical' | 'overdue';
  timeRemaining?: string;
  completedSteps?: number;
}

export function GMRApprovalHierarchy({
  hierarchy,
  currentStep,
  amount,
  urgency = 'normal',
  timeRemaining,
  completedSteps = 0
}: GMRApprovalHierarchyProps) {
  
  const getStepStatus = (index: number) => {
    if (index < completedSteps) return 'completed';
    if (index === currentStep - 1) return 'current';
    return 'pending';
  };

  const getStepIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <Check className="w-3 h-3 text-white" />;
      case 'current':
        return <Clock className="w-3 h-3 text-white" />;
      default:
        return <User className="w-3 h-3 text-gray-400" />;
    }
  };

  const getStepColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-500';
      case 'current':
        return urgency === 'overdue' ? 'bg-red-500' : 
               urgency === 'critical' ? 'bg-orange-500' : 
               urgency === 'warning' ? 'bg-yellow-500' : 'bg-blue-500';
      default:
        return 'bg-gray-300';
    }
  };

  const getUrgencyBadge = () => {
    if (!timeRemaining || urgency === 'normal') return null;
    
    const colors = {
      warning: 'text-yellow-600 bg-yellow-50',
      critical: 'text-orange-600 bg-orange-50',
      overdue: 'text-red-600 bg-red-50'
    };

    return (
      <div className={cn(
        "flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium",
        colors[urgency]
      )}>
        <AlertCircle className="w-3 h-3" />
        <span>{timeRemaining}</span>
      </div>
    );
  };

  return (
    <div className="space-y-3">
      {/* Amount and Threshold Display */}
      <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
        <div>
          <p className="text-xs text-gray-500 dark:text-gray-400">Request Amount</p>
          <p className="text-lg font-semibold text-gray-900 dark:text-white">
            ₹{amount.toFixed(1)}L
          </p>
        </div>
        {getUrgencyBadge()}
      </div>

      {/* Approval Hierarchy Steps */}
      <div className="relative">
        {hierarchy.map((level, index) => {
          const status = getStepStatus(index);
          const isLast = index === hierarchy.length - 1;
          
          return (
            <div key={level.level} className="relative">
              {/* Connector Line */}
              {!isLast && (
                <div 
                  className={cn(
                    "absolute left-4 top-8 w-0.5 h-8",
                    index < completedSteps ? 'bg-green-500' : 'bg-gray-300'
                  )}
                />
              )}
              
              {/* Step Item */}
              <div className="flex items-center gap-3 p-2">
                {/* Step Icon */}
                <div className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0",
                  getStepColor(status)
                )}>
                  {getStepIcon(status)}
                </div>
                
                {/* Step Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className={cn(
                      "text-sm font-medium",
                      status === 'completed' ? 'text-green-600' :
                      status === 'current' ? 'text-blue-600' :
                      'text-gray-500'
                    )}>
                      {level.name}
                    </p>
                    {level.threshold > 0 && (
                      <span className="text-xs text-gray-400">
                        (&gt;{level.threshold}L)
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {status === 'completed' ? 'Approved' :
                     status === 'current' ? 'In Review' :
                     'Pending'}
                  </p>
                </div>
                
                {/* Status Indicator */}
                {status === 'current' && (
                  <ChevronRight className="w-4 h-4 text-blue-500 animate-pulse" />
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Progress Bar */}
      <div className="mt-4">
        <div className="flex justify-between text-xs text-gray-500 mb-1">
          <span>Progress</span>
          <span>{completedSteps}/{hierarchy.length} Approvals</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-blue-500 h-2 rounded-full transition-all duration-300"
            style={{ width: `${(completedSteps / hierarchy.length) * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
}