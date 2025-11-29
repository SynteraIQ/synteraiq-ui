/**
 * CrossUtilRequestDetail Component
 * 
 * Detailed view of a cross-utilization request with approval actions
 */

'use client';

import { useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Button, Textarea, Label } from '@synteraiq/design-system';
import { useFetchAOPProjectMetadata } from '@/src/features/playbooks/capex/projects/api/useFetchAOPProjectMetadata';
import {
  CheckCircle,
  XCircle,
  DollarSign,
  ArrowRightLeft,
  AlertCircle,
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useRequiredSlug } from '@/src/features/platform/common/providers/SlugContext';
import { useFetchCrossUtilRequest } from '@/src/features/playbooks/capex/cross-utilization/api/useFetchCrossUtilRequest';
import { useTransferBudget } from '@/src/features/playbooks/capex/cross-utilization/api/useTransferBudget';
import { useAllocateFromProjects } from '@/src/features/playbooks/capex/cross-utilization/api/useAllocateFromProjects';
import { CrossUtilStatusBadge } from '@/src/features/playbooks/capex/cross-utilization/ui/CrossUtilStatusBadge/CrossUtilStatusBadge';
import { CrossUtilTimeline } from '@/src/features/playbooks/capex/cross-utilization/ui/CrossUtilTimeline/CrossUtilTimeline';
import { AllocateBudgetsDialog } from '@/src/features/playbooks/capex/cross-utilization/ui/AllocateBudgetsDialog/AllocateBudgetsDialog';
import { ProjectAllocationForm } from '@/src/features/playbooks/capex/cross-utilization/ui/ProjectAllocationForm';
import type { CrossUtilizationAllocation } from '@/src/features/playbooks/capex/cross-utilization/model/types';
import { useCurrencySymbol } from '@/src/features/platform/account/hooks/useAccountSettings';
import {
  computePercentAllocated,
  formatCrossUtilAmount,
} from '@/src/features/playbooks/capex/cross-utilization/utils/amount-utils';

interface CrossUtilRequestDetailProps {
  requestId: string;
  currentUserId: string;
  workflowStepId?: string;  // Optional - only present when coming from approvals
  stepAction?: 'allocate_budget_sources';  // Only SPG allocates for external
}

export const CrossUtilRequestDetail = ({
  requestId,
  currentUserId,
  workflowStepId,
  stepAction,
}: CrossUtilRequestDetailProps) => {
  const router = useRouter();
  const params = useParams();
  const playbookSlug = (params?.playbookSlug as string) || 'capex';
  const { slug } = useRequiredSlug();
  const currencySymbol = useCurrencySymbol();

  // Fetch fiscal year from backend metadata (single source of truth)
  const { data: aopMetadata } = useFetchAOPProjectMetadata({ playbookSlug });
  // Dynamic fallback: Indian fiscal year ends in March
  const now = new Date();
  const fallbackFY = now.getMonth() >= 3 ? now.getFullYear() + 1 : now.getFullYear();
  const currentFiscalYear = aopMetadata?.current_fiscal_year || fallbackFY;
  const [comments, setComments] = useState('');
  const [showAllocateDialog, setShowAllocateDialog] = useState(false);
  const [projectAllocations, setProjectAllocations] = useState<any[]>([]);
  const [showAllocationForm, setShowAllocationForm] = useState(false);

  // Fetch request detail
  const { data, isLoading, error, refetch } = useFetchCrossUtilRequest(requestId);
  const transferMutation = useTransferBudget(requestId);
  const allocateProjectsMutation = useAllocateFromProjects();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-sm text-muted-foreground">Loading request...</div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-sm text-destructive">Failed to load request</div>
      </div>
    );
  }

  const { request, allocations } = data;
  const requestedLabel = formatCrossUtilAmount({
    displayValue: request.requested_amount_display_value,
    absValue: request.requested_amount,
    unit: request.requested_amount_currency_unit,
    currencySymbol,
  });
  const allocatedLabel = formatCrossUtilAmount({
    displayValue: request.total_allocated_display_value,
    absValue: request.total_allocated,
    unit: request.total_allocated_currency_unit ?? request.requested_amount_currency_unit,
    currencySymbol,
  });
  const remainingAbs = Math.max(request.requested_amount - request.total_allocated, 0);
  const remainingLabel = formatCrossUtilAmount({
    absValue: remainingAbs,
    unit: request.requested_amount_currency_unit,
    currencySymbol,
  });
  const progressPercentage = computePercentAllocated(request.total_allocated, request.requested_amount);

  // Debug logging
  console.log('🔍 Cross-util request:', {
    type: request.type,
    status: request.status,
    allocations: allocations.length,
    showForm: showAllocationForm,
  });

  // Calculate if fully allocated
  const isFullyAllocated = request.total_allocated >= request.requested_amount;
  const canApprove = request.status === 'allocated' && isFullyAllocated;
  const canAllocate = ['draft', 'submitted', 'allocated'].includes(request.status);

  // Handle approve
  const handleApprove = async () => {
    try {
      await transferMutation.mutateAsync({
        approved_by: currentUserId,
        comments: comments.trim() || undefined,
      });
      refetch();
    } catch (error) {
      console.error('Failed to approve:', error);
    }
  };

  // Handle allocate success
  const handleAllocateSuccess = () => {
    refetch();
    setShowAllocateDialog(false);
  };

  // Handle HOD allocate projects
  const handleAllocateProjects = async () => {
    try {
      await allocateProjectsMutation.mutateAsync({
        requestId,
        allocations: projectAllocations,
      });
      refetch();
      setShowAllocationForm(false);
      setProjectAllocations([]);
    } catch (error) {
      console.error('Failed to allocate:', error);
    }
  };

  return (
    <div className="px-6 py-4 space-y-4 max-w-6xl">
      {/* Compact Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h1 className="text-lg font-semibold">Cross-Util Request</h1>
          <CrossUtilStatusBadge status={request.status} />
          <span className="text-xs text-muted-foreground">#{request.id.slice(0, 8)}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Left Column */}
        <div className="space-y-4">
          {/* Request Details Card - Compact */}
          <div className="p-4 rounded-lg border bg-card space-y-3">
            <h3 className="text-sm font-semibold">Request Details</h3>

            <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
              <div>
                <span className="text-muted-foreground">From:</span>{' '}
                <span className="font-medium">{request.requesting_entity_name || request.requesting_entity_type}</span>
              </div>
              <div>
                <span className="text-muted-foreground">For:</span>{' '}
                <span className="font-medium">{request.triggering_entity_name || 'Proposal'}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Requested:</span>{' '}
                <span className="font-semibold">{requestedLabel}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Allocated:</span>{' '}
                <span className={`font-semibold ${isFullyAllocated ? 'text-green-600' : 'text-orange-600'}`}>
                  {allocatedLabel}
                </span>
              </div>
              <div className="col-span-2">
                <span className="text-muted-foreground">Shortfall:</span>{' '}
                <span className="font-semibold text-red-600">{remainingLabel}</span>
                <span className="text-xs text-muted-foreground ml-2">
                  (Amount needed beyond available budget)
                </span>
              </div>
            </div>

            {/* Compact progress bar */}
            <div className="space-y-1">
              <div className="w-full bg-gray-200 rounded-full h-1.5">
                <div
                  className={`h-1.5 rounded-full ${isFullyAllocated ? 'bg-green-600' : 'bg-orange-600'}`}
                  style={{ width: `${progressPercentage}%` }}
                />
              </div>
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>{progressPercentage.toFixed(0)}% allocated</span>
                {!isFullyAllocated && (
                  <span>{remainingLabel} remaining</span>
                )}
              </div>
            </div>

            {request.justification && (
              <div className="pt-2 border-t text-sm text-muted-foreground">
                {request.justification}
              </div>
            )}
          </div>

        </div>

        {/* Right Column */}
        <div className="space-y-4">
          {/* SPG Allocation Form - For External cross-util */}
          {stepAction === 'allocate_budget_sources' && (
            <div className="p-4 rounded-lg border bg-card space-y-3">
              <h3 className="text-sm font-semibold">SPG: Allocate from AOP Projects</h3>

              {allocations.length > 0 ? (
                <div className="text-xs text-green-600">
                  ✓ Saved {allocations.length} allocation{allocations.length > 1 ? 's' : ''}
                </div>
              ) : (
                <>
                  <ProjectAllocationForm
                    departmentId={undefined} // SPG allocates from ALL departments, not just requesting dept
                    fiscalYear={currentFiscalYear}
                    requestedAmount={parseFloat(request.requested_amount.toString())}
                    onAllocationsChange={setProjectAllocations}
                    isSpgAllocation={true} // Indicate this is SPG cross-department allocation
                  />
                  
                  <Button
                    size="sm"
                    onClick={handleAllocateProjects}
                    disabled={projectAllocations.length === 0 || allocateProjectsMutation.isPending}
                    className="w-full"
                  >
                    {allocateProjectsMutation.isPending ? 'Saving...' : 'Save Allocations'}
                  </Button>
                </>
              )}
            </div>
          )}

          {/* Allocations List - Show saved allocations */}
          {allocations.length > 0 && (
            <div className="p-4 rounded-lg border bg-card space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold">Allocations ({allocations.length})</h3>
                <span className="text-xs text-muted-foreground">
                  Total: {allocatedLabel}
                </span>
              </div>

              {/* Allocations Table */}
              <div className="space-y-2">
                {/* Table Header */}
                <div className="grid grid-cols-[1fr,80px,80px] gap-2 text-xs text-muted-foreground font-medium pb-1 border-b">
                  <div>Source Project</div>
                  <div className="text-right">Amount</div>
                  <div className="text-right">Status</div>
                </div>

                {/* Allocation Rows */}
                <div className="space-y-1.5 max-h-[200px] overflow-y-auto pr-1">
                  {allocations.map((allocation) => (
                    <div
                      key={allocation.id}
                      className="grid grid-cols-[1fr,80px,80px] gap-2 items-center text-sm p-2 rounded hover:bg-muted/50"
                    >
                      {/* Project Name */}
                      <div className="truncate" title={allocation.donor_name}>
                        <span className="font-medium">{allocation.donor_name}</span>
                        {allocation.donor_code && (
                          <span className="text-xs text-muted-foreground ml-1">
                            ({allocation.donor_code})
                          </span>
                        )}
                      </div>

                      {/* Amount */}
                      <div className="text-right font-semibold text-green-700">
                        {formatCrossUtilAmount({
                          displayValue: allocation.allocated_amount_display_value,
                          absValue: allocation.allocated_amount,
                          unit: allocation.allocated_amount_currency_unit ?? request.requested_amount_currency_unit,
                          currencySymbol,
                        })}
                      </div>

                      {/* Status Badge */}
                      <div className="text-right">
                        <span
                          className={`inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium ${
                            allocation.status === 'transferred'
                              ? 'bg-green-50 text-green-700'
                              : allocation.status === 'allocated'
                              ? 'bg-blue-50 text-blue-700'
                              : 'bg-gray-50 text-gray-700'
                          }`}
                        >
                          {allocation.status === 'transferred' ? 'Done' : allocation.status === 'allocated' ? 'Ready' : allocation.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Allocation Summary */}
              {allocations.length > 0 && (
                <div className="text-xs text-muted-foreground pt-2 border-t">
                  <div className="flex items-center justify-between">
                    <span>Allocated by: {allocations[0]?.allocator?.name || 'System'}</span>
                    <span>
                      {allocations[0]?.created_at &&
                        formatDistanceToNow(new Date(allocations[0].created_at), { addSuffix: true })}
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Read-only view when coming from list (no workflow context) */}
          {!stepAction && request.type === 'external' && allocations.length === 0 && (
            <div className="p-4 rounded-lg border bg-muted/30 space-y-2">
              <h3 className="text-sm font-semibold">Cross-Utilization Details</h3>
              <div className="text-sm text-muted-foreground">
                <p>No allocations yet</p>
              </div>
              <p className="text-xs text-muted-foreground">
                Go to Approvals to take action on this request.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

