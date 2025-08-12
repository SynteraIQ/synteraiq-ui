'use client';

import { useFetchSingleCapexProposal } from "@/shared/fetch/capex/useFetchSingleCapexProposal";
import { AIPopup, AIPopupWrapper, ApprovalWorkflow, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, formatCurrency, Loading, PriorityBadge, StatusBadge } from "@synteraiq/design-system";
import { AlertCircle, ArrowLeft, Check, Pause, X } from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { useFetchApprovals } from '../../../shared/fetch/useFetchApprovals';
import { useMutateApproveRequest } from '../../../shared/fetch/useMutateApproveRequest';
import { useMutateHoldRequest } from '../../../shared/fetch/useMutateHoldRequest';
import { useMutateRejectRequest } from '../../../shared/fetch/useMutateRejectRequest';
import AssistantFlow from '../assistant/AssistantFlow';
import { messageSuggestions } from '../assistant/messageSuggestions';
import { Approval } from '../types';
import { convertWorkflowSteps, getCurrentStepIndex } from '../utils/workflowHelpers';

export default function ApprovalDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { data: approvals = [], isLoading, refetch } = useFetchApprovals();
  const [selectedStepIndex, setSelectedStepIndex] = useState(0);

  const approval = approvals.find((a: Approval) => a.id === params.id);

  // Convert workflow steps and get current step
  const workflowSteps = approval?.approval_workflow?.steps
    ? convertWorkflowSteps(approval.approval_workflow.steps)
    : [];
  const currentStepIndex = approval?.approval_workflow?.steps
    ? getCurrentStepIndex(approval.approval_workflow.steps)
    : 0;


  const { data: capexProposal } = useFetchSingleCapexProposal({ id: approval?.id as string, enabled: !!approval?.id });

  // Mutations
  const { mutate: approveRequest } = useMutateApproveRequest();
  const { mutate: rejectRequest } = useMutateRejectRequest();
  const { mutate: holdRequest } = useMutateHoldRequest();

  // Action handlers
  const handleApprove = () => {
    if (!approval) return;

    approveRequest(
      {
        id: approval.id,
        proposal_name: approval.proposal_name
      },
      {
        onSuccess: () => {
          toast.success(`Proposal ${approval.proposal_name} approved`);
          router.push('/approvals');
        },
        onError: (error) => {
          console.error('Approve error:', error);
          toast.error(`Failed to approve proposal`, { description: error?.message || 'Unknown error' });
        }
      }
    );
  };

  const handleReject = () => {
    if (!approval) return;

    rejectRequest(
      {
        id: approval.id,
        proposal_name: approval.proposal_name
      },
      {
        onSuccess: () => {
          toast.success(`Proposal ${approval.proposal_name} rejected`);
          router.push('/approvals');
        },
        onError: (error) => {
          console.error('Reject error:', error);
          toast.error(`Failed to reject proposal`, { description: error?.message || 'Unknown error' });
        }
      }
    );
  };

  const handleHold = () => {
    if (!approval) return;

    holdRequest(
      {
        id: approval.id,
        proposal_name: approval.proposal_name
      },
      {
        onSuccess: () => {
          toast.success(`Proposal ${approval.proposal_name} put on hold`);
          router.push('/approvals');
        },
        onError: (error) => {
          console.error('Hold error:', error);
          toast.error(`Failed to put proposal on hold`, { description: error?.message || 'Unknown error' });
        }
      }
    );
  };



  // Set the selected step to the current active step when the approval loads
  useEffect(() => {
    if (approval?.approval_workflow?.steps) {
      setSelectedStepIndex(currentStepIndex);
    }
  }, [approval, currentStepIndex]);

  const renderDetails = () => {

    if (isLoading) {
      return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-green-50 p-6">
          <div className="max-w-full mx-auto">
            <Loading size="lg" text="Loading approval details..." />
          </div>
        </div>
      );
    }

    if (!approval) {
      return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-green-50 p-6">
          <div className="max-w-full mx-auto">
            <div className="bg-white rounded-xl shadow-lg p-8 text-center">
              <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Approval Not Found</h2>
              <p className="text-gray-600 mb-6">The approval request you're looking for doesn't exist.</p>
              <Button onClick={() => router.push('/approvals')} variant="outline">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-screen p-4">
        <div className="max-w-full mx-auto">
          {/* Header */}
          <div>
            <Button
              onClick={() => router.push('/approvals')}
              variant="ghost"
              className="mb-4 hover:bg-white/50"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>


          </div>

          {/* Proposal Details Card - Full Width */}
          <Card className="bg-white shadow-sm border border-gray-200 mb-4">
            <CardHeader>
              <CardTitle className="text-lg">Proposal Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
                <div>
                  <p className="text-xs text-gray-500 mb-1">Proposal Name</p>
                  <p className="text-sm font-medium text-gray-900">{approval.proposal_name}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Department</p>
                  <p className="text-sm font-medium text-gray-900">{approval.department}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Amount</p>
                  <p className="text-sm font-medium text-gray-900">{formatCurrency(approval.amount)}</p>
                </div>
                {approval.requester_name && (
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Requested By</p>
                    <p className="text-sm font-medium text-gray-900">{approval.requester_name}</p>
                  </div>
                )}
                {approval.requester_email && (
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Requester Email</p>
                    <p className="text-sm font-medium text-gray-900">{approval.requester_email}</p>
                  </div>
                )}
                {approval.request_date && (
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Request Date</p>
                    <p className="text-sm font-medium text-gray-900">
                      {new Date(approval.request_date).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                )}
                {approval.due_date && (
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Due Date</p>
                    <p className="text-sm font-medium text-gray-900">
                      {new Date(approval.due_date).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                )}
                {approval.project_name && (
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Project</p>
                    <p className="text-sm font-medium text-gray-900">{approval.project_name}</p>
                  </div>
                )}
                {approval.priority && (
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Priority</p>
                    <div className="mt-1">
                      <PriorityBadge priority={approval.priority} />
                    </div>
                  </div>
                )}
                <div>
                  <p className="text-xs text-gray-500 mb-1">Status</p>
                  <div className="mt-1">
                    <StatusBadge status={approval.status} />
                  </div>
                </div>
                {approval.workflow_id && (
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Workflow ID</p>
                    <p className="text-sm font-medium text-gray-900">{approval.workflow_id}</p>
                  </div>
                )}
              </div>
              <div className="mt-4 pt-4 space-y-4 border-t border-gray-200">

                {approval.description && (
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Description</p>
                    <p className="text-sm text-gray-700">{approval.description}</p>
                  </div>
                )}
                {capexProposal?.justification && (
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Proposal Justification</p>
                    <p className="text-sm text-gray-700">{capexProposal.justification}</p>
                  </div>
                )}
                {/* {capexProposal?.payback_roi && (
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Payback ROI</p>
                    <p className="text-sm text-gray-700">{capexProposal.payback_roi}</p>
                  </div>
                )} */}
              </div>
            </CardContent>
          </Card>

          {/* Main Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Large Workflow Section */}
            <div className="col-span-12 lg:col-span-8 space-y-4">
              {/* Action Card - Always visible */}
              <Card className="bg-white shadow-sm border border-gray-200">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg">Actions</CardTitle>
                  <CardDescription className="text-gray-600">
                    Review and take action on this approval request
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {workflowSteps[selectedStepIndex].status === 'in_progress' ? (
                    <div className="py-4">
                      <div className="flex flex-col sm:flex-row gap-3">
                        <Button
                          className="bg-green-600 hover:bg-green-700 text-white shadow-md hover:shadow-lg transition-all flex-1"
                          onClick={handleApprove}
                        >
                          <Check className="w-5 h-5 mr-2" />
                          Approve Request
                        </Button>

                        <Button
                          variant="destructive"
                          className="shadow-md hover:shadow-lg transition-all flex-1"
                          onClick={handleReject}
                        >
                          <X className="w-5 h-5 mr-2" />
                          Reject Request
                        </Button>

                        <Button
                          variant="outline"
                          className="border-orange-300 text-orange-700 hover:bg-orange-50 shadow-md hover:shadow-lg transition-all flex-1"
                          onClick={handleHold}
                        >
                          <Pause className="w-5 h-5 mr-2" />
                          Put on Hold
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="py-4 text-gray-500">
                      No actions available for this step
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Step Details Card */}
              {selectedStepIndex !== null && workflowSteps[selectedStepIndex] && (
                <Card className="bg-white shadow-sm border border-gray-200">
                  <CardHeader>
                    <CardTitle className="text-lg">Step Details</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-3 text-sm font-semibold ${workflowSteps[selectedStepIndex].status === 'completed'
                          ? 'bg-green-500 text-white'
                          : workflowSteps[selectedStepIndex].status === 'in_progress' && approval.status === 'pending_approval'
                            ? 'bg-orange-500 text-white'
                            : 'bg-blue-500 text-white'
                          }`}>
                          {workflowSteps[selectedStepIndex].status === 'completed' ? '✓' : selectedStepIndex + 1}
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">{workflowSteps[selectedStepIndex].name}</h3>
                          <p className="text-gray-500 text-sm">{workflowSteps[selectedStepIndex].approver}</p>
                        </div>
                      </div>
                    </div>

                    {/* Notes if available */}
                    {workflowSteps[selectedStepIndex].notes && (
                      <div className="mt-3 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                        <p className="text-yellow-800 text-sm italic">"{workflowSteps[selectedStepIndex].notes}"</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Vertical Steps Panel */}
            <div className="col-span-12 lg:col-span-4">
              <Card className="bg-white shadow-lg border border-gray-200 overflow-hidden h-fit sticky top-6">
                <CardHeader>
                  <CardTitle>Approval Steps</CardTitle>
                  <CardDescription>View the approval workflow for this proposal</CardDescription>
                </CardHeader>
                <div className="py-4">
                  <ApprovalWorkflow
                    steps={workflowSteps}
                    selectedStepIndex={selectedStepIndex}
                    onStepClick={(_, index) => setSelectedStepIndex(index)}
                    showConnectors={false}
                    compact={true}
                    title=""
                  />
                </div>
              </Card>
            </div>
          </div>
        </div>
      </div>
    );

  }

  return (
    <AIPopupWrapper>
      {renderDetails()}

      <AIPopup
        title="Approvals Assistant"
        headerClassName="bg-gradient-to-r from-green-500 to-green-600"
        messageSuggestions={messageSuggestions}
      >
        <AssistantFlow showListOption={false} />
      </AIPopup>


    </AIPopupWrapper>
  )
}