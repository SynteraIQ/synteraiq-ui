'use client';

import { useMutateSubmitProposal } from "@/src/features/playbooks/capex/proposals/api/useMutateSubmitProposal";
import { WorkflowVerticalStepsPanel } from '@/src/features/platform/workflow/ui/WorkflowVerticalStepsPanel';
import { showErrorToast } from '@/src/features/platform/common/utils/error-handler';
import { Button } from "@synteraiq/design-system";
import { ArrowRight, FileText } from 'lucide-react';
import { toast } from "sonner";
import { isApprovalMatrixError, ApprovalMatrixError } from "@/src/features/playbooks/capex/proposals/api/useMutateSubmitProposal";
import { useRouter, useParams } from 'next/navigation';
import { AttachmentIconDropdown } from '@/src/features/playbooks/capex/proposals/ui/AttachmentIconDropdown/AttachmentIconDropdown';
import { downloadProposalAttachments } from '@/src/features/playbooks/capex/proposals/utils/proposal-download-utils';

export interface ProposalWorkflowProps {
    proposal: any;
    onProposalChange?: (proposal: any | null) => void;
}

/**
 * Standalone proposal workflow component that displays proposal details and workflow steps.
 * Does not depend on ProposalIQProvider context.
 */
export const ProposalWorkflow = ({ proposal, onProposalChange }: ProposalWorkflowProps) => {
    const submitMutation = useMutateSubmitProposal();
    const router = useRouter();
    const params = useParams();
    const slug = params?.slug as string;
    const playbookSlug = params?.playbookSlug as string || 'capex';

    // Handle proposal submission
    const handleSubmit = async (proposalId: string) => {
        try {
            await submitMutation.mutateAsync({
                proposalId,
                notes: 'Submitted for approval'
            });
            toast.success('Proposal submitted for approval');
            onProposalChange?.(null);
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

    const attachmentCount = proposal?.attachment_count || (proposal?.attachments?.length || 0);

    const handleDownloadAll = () => {
        if (!proposal?.id) return;
        downloadProposalAttachments(proposal.id, playbookSlug);
    };

    if (!proposal) {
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
                <div className="p-4 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                            <h3 className="text-base font-semibold text-foreground cursor-default" title={proposal.name}>
                                {proposal.name?.length > 15
                                    ? `${proposal.name.slice(0, 15)}...`
                                    : proposal.name}
                            </h3>

                            {proposal.justification && (
                                <div className="flex items-center gap-2 text-xs">
                                    <span className="text-muted-foreground/70">Justification:</span>
                                    <span className="text-muted-foreground cursor-default" title={proposal.justification}>
                                        {proposal.justification.length > 15
                                            ? `${proposal.justification.slice(0, 15)}...`
                                            : proposal.justification}
                                    </span>
                                </div>
                            )}
                        </div>

                        {attachmentCount > 0 && (
                            <AttachmentIconDropdown
                                attachmentCount={attachmentCount}
                                proposalId={proposal.id}
                                playbookSlug={playbookSlug}
                                onViewAll={() => {
                                    try {
                                        const url = new URL(window.location.href);
                                        url.searchParams.set('view', 'details');
                                        url.searchParams.set('proposalId', proposal.id);
                                        window.history.pushState({}, '', url.toString());
                                        window.dispatchEvent(new PopStateEvent('popstate'));
                                    } catch {
                                        window.location.href = `?view=details&proposalId=${proposal.id}`;
                                    }
                                }}
                                onDownloadAll={handleDownloadAll}
                            />
                        )}
                    </div>
                </div>

                {/* Submit Button for Draft */}
                {proposal.status === 'draft' && (
                    <div className="p-3 border-t bg-muted/5">
                        <Button
                            className="w-full"
                            size="sm"
                            onClick={() => handleSubmit(proposal.id)}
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
                <WorkflowVerticalStepsPanel workflowInstanceId={proposal.workflow_run_id} />
            </div>
        </div>
    );
};
