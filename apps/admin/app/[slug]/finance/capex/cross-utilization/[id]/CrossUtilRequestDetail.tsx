/**
 * CrossUtilRequestDetail Component
 * 
 * Detailed view of a cross-utilization request with approval actions
 */

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Textarea, Label } from '@synteraiq/design-system';
import {
  CheckCircle,
  XCircle,
  DollarSign,
  ArrowRightLeft,
  AlertCircle,
} from 'lucide-react';
import { formatCurrency } from '@/src/utils/format';
import { formatDistanceToNow } from 'date-fns';
import { useRequiredSlug } from '@/src/providers/SlugContext';
import { useFetchCrossUtilRequest } from '@/src/features/finance/cross-utilization/api/useFetchCrossUtilRequest';
import { useTransferBudget } from '@/src/features/finance/cross-utilization/api/useTransferBudget';
import { useAllocateFromProjects } from '@/src/features/finance/cross-utilization/api/useAllocateFromProjects';
import { CrossUtilStatusBadge } from '@/src/features/finance/cross-utilization/ui/CrossUtilStatusBadge/CrossUtilStatusBadge';
import { CrossUtilTimeline } from '@/src/features/finance/cross-utilization/ui/CrossUtilTimeline/CrossUtilTimeline';
import { AllocateBudgetsDialog } from '@/src/features/finance/cross-utilization/ui/AllocateBudgetsDialog/AllocateBudgetsDialog';
import { ProjectAllocationForm } from '@/src/features/finance/cross-utilization/ui/ProjectAllocationForm';
import type { CrossUtilizationAllocation } from '@/src/features/finance/cross-utilization/model/types';

interface CrossUtilRequestDetailProps {
  requestId: string;
  currentUserId: string;
}

export const CrossUtilRequestDetail = ({
  requestId,
  currentUserId,
}: CrossUtilRequestDetailProps) => {
  const router = useRouter();
  const { slug } = useRequiredSlug();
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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold">Cross-Utilization Request</h1>
            <CrossUtilStatusBadge status={request.status} />
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border ${
                request.type === 'internal'
                  ? 'bg-blue-100 text-blue-700 border-blue-200'
                  : 'bg-purple-100 text-purple-700 border-purple-200'
              }`}
            >
              {request.type === 'internal' ? 'Internal' : 'External'}
            </span>
          </div>
          <div className="text-sm text-muted-foreground font-mono">
            ID: {request.id}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {canAllocate && (
            <Button
              variant="outline"
              className="h-9 text-sm gap-2"
              onClick={() => setShowAllocateDialog(true)}
            >
              <DollarSign className="h-4 w-4" />
              {allocations.length > 0 ? 'Add More Budgets' : 'Allocate Budgets'}
            </Button>
          )}
          {canApprove && (
            <>
              <Button
                variant="outline"
                className="h-9 text-sm gap-2 text-destructive border-destructive/30 hover:bg-destructive/10"
              >
                <XCircle className="h-4 w-4" />
                Reject
              </Button>
              <Button
                className="h-9 text-sm gap-2"
                onClick={handleApprove}
                disabled={transferMutation.isPending}
              >
                <CheckCircle className="h-4 w-4" />
                {transferMutation.isPending ? 'Approving...' : 'Approve & Transfer'}
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Alert for incomplete allocation */}
      {canAllocate && !isFullyAllocated && (
        <div className="bg-orange-50 border border-orange-200 p-4 rounded-md flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-orange-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <div className="font-semibold text-sm text-orange-900">
              Incomplete Allocation
            </div>
            <div className="text-sm text-orange-700 mt-1">
              Still need to allocate {formatCurrency(request.requested_amount - request.total_allocated)}.
              Click "Allocate Budgets" to continue.
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Request Details Card */}
          <div className="border border-border rounded-md p-4 space-y-4">
            <h2 className="text-base font-semibold">Request Details</h2>

            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-xs text-muted-foreground uppercase tracking-wide">
                    Triggering Entity
                  </div>
                  <div className="text-sm font-medium mt-1">
                    {request.triggering_entity_name || request.triggering_entity_type}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground uppercase tracking-wide">
                    Requesting Entity
                  </div>
                  <div className="text-sm font-medium mt-1">
                    {request.requesting_entity_name || request.requesting_entity_type}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-xs text-muted-foreground uppercase tracking-wide">
                    Requested Amount
                  </div>
                  <div className="text-lg font-bold mt-1">
                    {formatCurrency(request.requested_amount)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground uppercase tracking-wide">
                    Allocated Amount
                  </div>
                  <div className="text-lg font-bold text-purple-700 mt-1">
                    {formatCurrency(request.total_allocated)}
                  </div>
                </div>
              </div>

              <div>
                <div className="text-xs text-muted-foreground uppercase tracking-wide">
                  Allocation Progress
                </div>
                <div className="mt-2 space-y-1.5">
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${
                        isFullyAllocated ? 'bg-green-600' : 'bg-purple-600'
                      }`}
                      style={{
                        width: `${Math.min(
                          (request.total_allocated / request.requested_amount) * 100,
                          100
                        )}%`,
                      }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">
                      {((request.total_allocated / request.requested_amount) * 100).toFixed(0)}%
                    </span>
                    {isFullyAllocated ? (
                      <span className="text-green-600 font-semibold flex items-center gap-1">
                        <CheckCircle className="h-3 w-3" />
                        Fully Allocated
                      </span>
                    ) : (
                      <span className="text-orange-600 font-semibold">
                        {formatCurrency(request.requested_amount - request.total_allocated)} remaining
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <div className="text-xs text-muted-foreground uppercase tracking-wide">
                  Justification
                </div>
                <div className="text-sm mt-1 whitespace-pre-wrap">
                  {request.justification}
                </div>
              </div>

              <div className="pt-2 border-t border-border text-xs text-muted-foreground">
                Initiated by {request.initiator?.name || 'Unknown'} •{' '}
                {formatDistanceToNow(new Date(request.created_at), { addSuffix: true })}
              </div>
            </div>
          </div>

          {/* Budget Allocations Card */}
          <div className="border border-border rounded-md p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold">Budget Allocations</h2>
              <span className="text-xs text-muted-foreground">
                {allocations.length} source(s)
              </span>
            </div>

            {allocations.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-32 border border-dashed border-gray-200 rounded-md">
                <ArrowRightLeft className="h-8 w-8 text-muted-foreground/50 mb-2" />
                <div className="text-sm text-muted-foreground">No budgets allocated yet</div>
              </div>
            ) : (
              <div className="space-y-2">
                {allocations.map((allocation: CrossUtilizationAllocation) => (
                  <div
                    key={allocation.id}
                    className="flex items-center justify-between p-3 rounded-md border border-border"
                  >
                    <div className="flex-1">
                      <div className="font-medium text-sm">{allocation.donor_name}</div>
                      {allocation.donor_code && (
                        <div className="text-xs text-muted-foreground font-mono">
                          {allocation.donor_code}
                        </div>
                      )}
                    </div>
                    <div className="text-right">
                      <div className="font-semibold">
                        {formatCurrency(allocation.allocated_amount)}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        from {formatCurrency(allocation.donor_available_budget)} available
                      </div>
                    </div>
                  </div>
                ))}

                <div className="pt-2 border-t border-border flex items-center justify-between">
                  <span className="font-semibold">Total Allocated:</span>
                  <span className="text-lg font-bold text-purple-700">
                    {formatCurrency(request.total_allocated)}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* HOD Allocation Form (if can allocate and type is external) */}
          {request.type === 'external' && request.status !== 'approved' && request.status !== 'rejected' && (
            <div className="border border-border rounded-md p-4 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold">HOD: Allocate from Projects</h2>
                {!showAllocationForm && allocations.length === 0 && (
                  <Button
                    size="sm"
                    onClick={() => {
                      console.log('🔘 Allocate Budgets clicked!');
                      setShowAllocationForm(true);
                    }}
                    className="h-8"
                  >
                    <DollarSign className="h-4 w-4 mr-1" />
                    Allocate Budgets
                  </Button>
                )}
              </div>

              {showAllocationForm ? (
                <div className="space-y-4">
                  <ProjectAllocationForm
                    departmentId={request.requesting_entity_id}
                    fiscalYear={new Date().getFullYear()}
                    requestedAmount={parseFloat(request.requested_amount.toString())}
                    onAllocationsChange={setProjectAllocations}
                  />
                  
                  <div className="flex gap-2 justify-end">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setShowAllocationForm(false);
                        setProjectAllocations([]);
                      }}
                    >
                      Cancel
                    </Button>
                    <Button
                      size="sm"
                      onClick={handleAllocateProjects}
                      disabled={projectAllocations.length === 0 || allocateProjectsMutation.isPending}
                    >
                      {allocateProjectsMutation.isPending ? 'Allocating...' : 'Save Allocations'}
                    </Button>
                  </div>
                </div>
              ) : allocations.length > 0 ? (
                <p className="text-sm text-muted-foreground">
                  Allocations have been saved. Return to approvals to complete the approval action.
                </p>
              ) : (
                <p className="text-sm text-muted-foreground">
                  As HOD, allocate budget from your department's AOP projects to fulfill this cross-utilization request.
                </p>
              )}
            </div>
          )}

          {/* Approval Section (if can approve) */}
          {canApprove && (
            <div className="border border-border rounded-md p-4 space-y-4">
              <h2 className="text-base font-semibold">Approval</h2>
              <div className="space-y-2">
                <Label htmlFor="comments">Comments (Optional)</Label>
                <Textarea
                  id="comments"
                  className="min-h-[80px] text-sm"
                  placeholder="Add approval comments..."
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                />
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Timeline Card */}
          <div className="border border-border rounded-md p-4 space-y-4">
            <h2 className="text-base font-semibold">Timeline</h2>
            <CrossUtilTimeline request={request} allocations={allocations} />
          </div>
        </div>
      </div>

      {/* Allocate Budgets Dialog */}
      {showAllocateDialog && (
        <AllocateBudgetsDialog
          isOpen={showAllocateDialog}
          onClose={() => setShowAllocateDialog(false)}
          request={request}
          onSuccess={handleAllocateSuccess}
        />
      )}
    </div>
  );
};

