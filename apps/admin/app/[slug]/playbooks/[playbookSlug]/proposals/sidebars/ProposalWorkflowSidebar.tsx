'use client';

import { useMutateSubmitProposal } from "@/src/features/capex/proposals/api/useMutateSubmitProposal";
import { WorkflowVerticalStepsPanel } from '@/src/features/shared/workflow/ui/WorkflowVerticalStepsPanel';
import { useFetchWorkflowSteps } from '@/src/features/shared/workflow/api/useFetchWorkflowStatus';
import { showErrorToast } from '@/src/shared/utils/error-handler';
import { Badge, Button, StatusBadge, formatCurrency, formatDate, useIqPanel, linearTokens } from "@synteraiq/design-system";
import {
    ArrowRight,
    Building2,
    Calendar,
    FileText,
    Hash,
    Layers,
    User
} from 'lucide-react';
import { toast } from "sonner";
import { useProposalIQ } from "@/src/capex/providers/ProposalIQContext";
import { ProposalBadge } from "@/src/features/capex/proposals/ui/ProposalBadge";
import { extractWorkflowProgress, extractStringField } from "@/src/shared/utils/workflow-progress-utils";
import { isApprovalMatrixError, ApprovalMatrixError } from "@/src/features/capex/proposals/api/useMutateSubmitProposal";
import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@synteraiq/design-system";
import { useRouter, useParams } from 'next/navigation';


export const ProposalWorkflowSidebar = () => {
    const { selectedProposal, setSelectedProposal } = useProposalIQ();
    const submitMutation = useMutateSubmitProposal();
    const router = useRouter();
    const params = useParams();
    const slug = params?.slug as string;
    const playbookSlug = params?.playbookSlug as string;

    // Fetch workflow status to show overall workflow state
    const { data: workflowData } = useFetchWorkflowSteps(selectedProposal?.workflow_run_id);

    // Handle proposal submission
    const handleSubmit = async (proposalId: string) => {
        try {
            await submitMutation.mutateAsync({
                proposalId,
                notes: 'Submitted for approval'
            });
            toast.success('Proposal submitted for approval');
            setSelectedProposal(null);
        } catch (error: unknown) {
            console.error('Submit error:', error);

            // Type assertion for error handling
            const typedError = error as Error | ApprovalMatrixError;

            // Handle approval matrix configuration errors specially
            if (isApprovalMatrixError(typedError)) {
                toast.error('Configuration Required', {
                    description: (typedError as ApprovalMatrixError).errors?.suggestion || typedError.message,
                    duration: 8000,
                    action: {
                        label: 'Configure',
                        onClick: () => {
                            // Navigate to approval matrix configuration using new path-based routing
                            router.push(`/${slug}/playbooks/${playbookSlug}/approval-matrices`);
                        }
                    }
                });
            } else {
                showErrorToast(typedError, { duration: 5000 });
            }
        }
    };

    if (!selectedProposal) {
        return (
            <div className="flex flex-col items-center justify-center h-full bg-muted/5">
                <FileText className="h-12 w-12 text-muted-foreground/20 mb-4" />
                <p className="text-sm font-medium text-muted-foreground">No proposal selected</p>
                <p className="text-xs text-muted-foreground/60 mt-1">Choose a proposal to view its details</p>
            </div>
        );
    }

    return (
        <div className="h-full flex flex-col">
            {/* Header */}
            <div className="border-b">
                {/* Title section */}
                <div className="p-4">
                    <div className="flex items-start justify-between">
                        <h3 className="text-base font-semibold text-foreground">
                            {selectedProposal.name}
                        </h3>
                    </div>
                    {selectedProposal.justification && (
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                            {selectedProposal.justification}
                        </p>
                    )}

                </div>

                {/* Key Information Grid - Use workflow data directly from API */}
                <div className="px-4 py-3 bg-muted/5 grid grid-cols-2 gap-3 text-xs ">
                    {/* Requester */}
                    <div className="flex items-center gap-2">
                        <User className="h-3.5 w-3.5 text-muted-foreground" />
                        <div>
                            <span className="text-muted-foreground">Requester: </span>
                            <span className="text-foreground font-medium text-xs">
                                {workflowData?.submitter_name || 
                                 selectedProposal.requester_name || 
                                 selectedProposal.submitter_name || 
                                 'Unknown'}
                            </span>
                        </div>
                    </div>

                    <ProposalBadge proposal={selectedProposal} className="w-fit" />

                    {/* Department - Can add if workflow API provides it
                    <div className="flex items-center gap-2">
                        <Building2 className="h-3.5 w-3.5 text-muted-foreground" />
                        <div>
                            <span className="text-muted-foreground">Department: </span>
                            <span className="text-foreground font-medium text-xs">
                                {workflowData ? 
                                    (workflowData as any).department_name || '-' :
                                    selectedProposal.department || '-'
                                }
                            </span>
                        </div>
                    </div> */}

                    {/* Budget */}
                    <div className="flex items-center gap-2">
                        <Hash className="h-3.5 w-3.5 text-muted-foreground" />
                        <div>
                            <span className="text-muted-foreground">Budget: </span>
                            <span className="text-foreground font-semibold text-sm">
                                {workflowData?.amount_display || 
                                 (workflowData?.amount ? formatCurrency(workflowData.amount) : null) ||
                                 formatCurrency(selectedProposal.amount || selectedProposal.total_capex || 0)
                                }
                            </span>
                        </div>
                    </div>


                    {/* Progress */}
                    <div className="flex items-center gap-2">
                        <Layers className="h-3.5 w-3.5 text-muted-foreground" />
                        <div>
                            <span className="text-muted-foreground">Progress: </span>
                            <span className="text-foreground font-medium text-xs">
                                {workflowData?.progress_display || 
                                 (workflowData?.current_step_info ?
                                    `Step ${workflowData.current_step_info.number || 0} of ${workflowData.total_steps || 0}` :
                                    'Not started'
                                )}
                            </span>
                        </div>
                    </div>

                    {/* Submitted Date */}
                    <div className="flex items-center gap-2">
                        <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                        <div>
                            <span className="text-muted-foreground">Submitted: </span>
                            <span className="text-foreground font-medium text-xs">
                                {workflowData?.started_at_display ||
                                 (selectedProposal.submitted_at ?
                                    formatDate(selectedProposal.submitted_at, { style: 'short' }) :
                                    'Draft'
                                )}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Submit Button for Draft */}
                {selectedProposal.status === 'draft' && (
                    <div className="p-3 border-t bg-muted/5">
                        <Button
                            className="w-full"
                            size="sm"
                            onClick={() => handleSubmit(selectedProposal.id)}
                            disabled={submitMutation.isPending}
                        >
                            <ArrowRight className="h-4 w-4 mr-2" />
                            Submit for Approval
                        </Button>
                    </div>
                )}
            </div>

            {/* Scrollable Content Area */}
            <div className="flex-1 overflow-y-auto p-4">
                <div className="space-y-4">
                    {/* Workflow Status Info */}
                    {workflowData && (
                        <div className="p-3 rounded-lg border bg-card">
                            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">Workflow Status</p>
                            <div className="flex items-center gap-2">
                                <Badge className={
                                    workflowData.status === 'running' ? 'bg-blue-100 text-blue-700 border-blue-200' :
                                    workflowData.status === 'completed' ? 'bg-emerald-100 text-emerald-700 border-emerald-200' :
                                    workflowData.status === 'failed' ? 'bg-red-100 text-red-700 border-red-200' :
                                    'bg-muted text-foreground'
                                }>
                                    {workflowData.status === 'running' ? 'In Progress' :
                                     workflowData.status === 'completed' ? 'Completed' :
                                     workflowData.status === 'failed' ? 'Failed' :
                                     workflowData.status}
                                </Badge>
                                {workflowData.current_step && (
                                    <span className="text-xs text-muted-foreground">
                                        • {workflowData.current_step}
                                    </span>
                                )}
                            </div>
                        </div>
                    )}

                    
                    {/* Current Stage Info - fallback if no workflow data */}
                    {!workflowData && selectedProposal.workflow_stage && (
                        <div className="p-3 rounded-lg border bg-card">
                            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">Current Stage</p>
                            <p className="text-sm font-semibold text-foreground">
                                {extractStringField(selectedProposal.workflow_stage)}
                            </p>
                        </div>
                    )}

                    {/* Workflow Steps */}
                    <div>
                        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                            Approval Workflow
                        </h4>
                        <WorkflowVerticalStepsPanel workflowInstanceId={selectedProposal.workflow_run_id} />
                    </div>
                </div>
            </div>
        </div>
    );
};