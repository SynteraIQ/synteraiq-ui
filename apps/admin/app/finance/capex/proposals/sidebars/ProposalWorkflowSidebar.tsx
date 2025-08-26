'use client';

import { useMutateSubmitProposal } from "@/src/features/proposals/api/useMutateSubmitProposal";
import { WorkflowVerticalStepsPanel } from '@/src/features/workflow/ui/WorkflowVerticalStepsPanel';
import { Button, Separator, StatusBadge, beautifyText, formatCurrency, formatDate, useIqPanel } from "@synteraiq/design-system";
import {
    ArrowRight,
    Building2,
    Calendar,
    Clock,
    DollarSign,
    FileText,
    Tag
} from 'lucide-react';
import { useEffect } from "react";
import { toast } from "sonner";
import { useProposalIQ } from "../ProposalIQContext";


export const ProposalWorkflowSidebar = () => {
    const { selectedProposal, setSelectedProposal, proposals } = useProposalIQ();
    const { setIsSidebarOpen } = useIqPanel();
    const submitMutation = useMutateSubmitProposal();

    // Handle proposal submission
    const handleSubmit = async (proposalId: string) => {
        try {
            await submitMutation.mutateAsync({
                proposalId,
                notes: 'Submitted for approval'
            });
            toast.success('Proposal submitted for approval');
            setIsSidebarOpen(false);
            setSelectedProposal(null);
        } catch (error) {
            toast.error('Failed to submit proposal');
            console.error('Submit error:', error);
        }
    };

    useEffect(() => {
        if (!selectedProposal && proposals.length > 0) {
            setSelectedProposal(proposals[0]);
        }
    }, []);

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
            {/* Header with Title and Status */}
            <div className="flex-shrink-0 space-y-4">
                <div>
                    <h2 className="text-lg font-semibold text-foreground line-clamp-2">
                        {selectedProposal.name}
                    </h2>
                    <div className="flex items-center pt-2 justify-between">
                        <span className="text-xs text-muted-foreground font-mono">
                            Proposal No. {selectedProposal.proposal_no}
                        </span>
                        <StatusBadge status={selectedProposal.status as any} compact />
                    </div>
                </div>

                {/* Submit Button for Draft */}
                <Button
                    className="w-full mt-3"
                    size="sm"
                    onClick={() => handleSubmit(selectedProposal.id)}
                    title={selectedProposal.status !== 'draft' ? 'Proposal is not in draft status' : 'Submit for Approval'}
                    disabled={submitMutation.isPending || selectedProposal.status !== 'draft'}
                >
                    <ArrowRight className="h-4 w-4 mr-2" />
                    Submit for Approval
                </Button>
                <Separator />


            </div>

            {/* Scrollable Content Area */}
            <div className="flex-1 overflow-y-auto py-6">
                {/* Business Justification */}
                {selectedProposal.justification && (
                    <div className="mb-6">
                        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                            Business Justification
                        </h3>
                        <p className="text-sm text-foreground/90 leading-relaxed">
                            {selectedProposal.justification}
                        </p>
                    </div>
                )}

                {/* Approval Workflow */}
                <div>
                    <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                        Approval Workflow
                    </h3>
                    <WorkflowVerticalStepsPanel workflowInstanceId={selectedProposal.workflow_run_id} />
                </div>
            </div>
        </div>
    );
};