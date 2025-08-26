'use client';

import { useState } from 'react';
import { ApprovalActions } from '@/src/features/approvals/model/types';
import { WorkflowVerticalStepsPanel } from '@/src/features/workflow/ui/WorkflowVerticalStepsPanel';
import { GMRApprovalHierarchy } from '@/src/features/approvals/ui/GMRApprovalHierarchy/GMRApprovalHierarchy';
import { AmountWithThreshold } from '@/src/features/approvals/ui/AmountWithThreshold/AmountWithThreshold';
import { beautifyText, Button, StatusBadge } from '@synteraiq/design-system';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@synteraiq/design-system/shadcn/tabs';
import { CheckCircle, FileText, PauseCircle, XCircle, GitBranch, TrendingUp } from 'lucide-react';
import { useApprovalIQ } from '../ApprovalIQContext';


export function ApprovalWorkflowSidebar() {
  const { selectedApproval, isLoading, handleApprovalAction } = useApprovalIQ();
  const [activeTab, setActiveTab] = useState('hierarchy');



  if (!selectedApproval) {
    return (
      <div className="p-4 text-center text-muted-foreground">
        <FileText className="h-12 w-12 mx-auto mb-3 opacity-30" />
        <p className="text-sm">Select an approval from the list to view details</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b bg-gradient-to-r from-background to-muted/10">
        {/* Title row with project name and status badge */}
        <div className="flex items-start justify-between mb-3">
          <h3 className="text-base font-semibold text-foreground">
            {selectedApproval.project_name}
          </h3>
          <StatusBadge
            status={selectedApproval.status as any}
            className="ml-2"
          />
        </div>

        {/* Info row with ID, Department, and Enhanced Amount */}
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="font-medium">
            {beautifyText(selectedApproval.id)}
          </span>
          <span className="text-muted-foreground/50">•</span>
          <span>
            {selectedApproval.department}
          </span>
          <span className="text-muted-foreground/50">•</span>
          {/* Use enhanced amount display if available */}
          {(selectedApproval as any).amount_display ? (
            <AmountWithThreshold
              amount={(selectedApproval as any).amount}
              amountDisplay={(selectedApproval as any).amount_display}
              approvalLevel={(selectedApproval as any).approval_level}
              approvalLevelCode={(selectedApproval as any).approval_level_code}
              approvalLevelColor={(selectedApproval as any).approval_level_color}
              thresholdIndicator={(selectedApproval as any).threshold_indicator}
              showDetails={true}
            />
          ) : (
            <span className="font-semibold text-primary">
              {selectedApproval.amount ?
                `₹${new Intl.NumberFormat('en-IN').format(selectedApproval.amount)}` :
                '₹35L'
              }
            </span>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="px-4 py-4 border-b bg-gradient-to-b from-muted/20 to-background">
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="default"
            className="text-xs h-9 flex-1 bg-emerald-600 hover:bg-emerald-700 shadow-sm transition-all hover:shadow-md"
            onClick={() => handleApprovalAction(selectedApproval, ApprovalActions.APPROVE)}
            disabled={isLoading}
          >
            <CheckCircle className="h-3.5 w-3.5 mr-1.5" />
            Approve
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="text-xs h-9 flex-1 border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100 hover:border-amber-300 shadow-sm transition-all hover:shadow-md dark:bg-amber-950/20 dark:border-amber-800 dark:text-amber-400 dark:hover:bg-amber-950/40"
            onClick={() => handleApprovalAction(selectedApproval, ApprovalActions.HOLD)}
            disabled={isLoading}
          >
            <PauseCircle className="h-3.5 w-3.5 mr-1.5" />
            Hold
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="text-xs h-9 flex-1 border-red-200 bg-red-50 text-red-700 hover:bg-red-100 hover:border-red-300 shadow-sm transition-all hover:shadow-md dark:bg-red-950/20 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-950/40"
            onClick={() => handleApprovalAction(selectedApproval, ApprovalActions.REJECT)}
            disabled={isLoading}
          >
            <XCircle className="h-3.5 w-3.5 mr-1.5" />
            Reject
          </Button>
        </div>
      </div>

      {/* Workflow Progress - with Tabs for different views */}
      <div className="flex-1 overflow-y-auto p-4">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-4">
            <TabsTrigger value="hierarchy" className="text-xs">
              <GitBranch className="w-3 h-3 mr-1" />
              GMR Hierarchy
            </TabsTrigger>
            <TabsTrigger value="workflow" className="text-xs">
              <TrendingUp className="w-3 h-3 mr-1" />
              Workflow Status
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="hierarchy" className="mt-0">
            {(selectedApproval as any).approval_hierarchy ? (
              <GMRApprovalHierarchy
                hierarchy={(selectedApproval as any).approval_hierarchy}
                currentStep={(selectedApproval as any).current_step || 1}
                amount={(selectedApproval as any).amount}
                urgency={(selectedApproval as any).urgency}
                timeRemaining={(selectedApproval as any).time_remaining_display}
                completedSteps={(selectedApproval as any).approvers_completed || 0}
              />
            ) : (
              <div className="text-sm text-muted-foreground">
                Approval hierarchy not available
              </div>
            )}
          </TabsContent>
          
          <TabsContent value="workflow" className="mt-0">
            <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
              Approval Steps
            </h4>
            <div className="space-y-4">
              <WorkflowVerticalStepsPanel workflowInstanceId={selectedApproval.workflow_run_id} />
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}