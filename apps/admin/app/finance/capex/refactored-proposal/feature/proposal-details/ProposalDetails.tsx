'use client';

import { useIqPanel } from "@synteraiq/design-system";
import { useProposalIQ } from "../../context/ProposalIQContext";
import { ProposalDetailsPanel } from "../../../proposal/components/ProposalDetailsPanel";
import { useFetchWorkflowStatus } from "@/shared/fetch/workflow/useFetchWorkflowStatus";
import { useMutateSubmitProposal } from "@/shared/fetch/capex/useMutateSubmitProposal";
import { useMemo } from "react";
import { toast } from "sonner";

export const ProposalDetails = () => {
    const { selectedProposal } = useProposalIQ();
    const submitMutation = useMutateSubmitProposal();
    
    // Debug logging
    console.log('Selected Proposal:', selectedProposal);
    console.log('Workflow Instance ID:', selectedProposal?.workflow_instance_id);
    
    // Fetch workflow status if we have a workflow instance ID
    const { data: workflowStatus, error: workflowError } = useFetchWorkflowStatus(
        selectedProposal?.workflow_instance_id
    );
    
    console.log('Workflow Status:', workflowStatus);
    console.log('Workflow Error:', workflowError);
    
    // Handle proposal submission
    const handleSubmit = async (proposalId: string) => {
        try {
            await submitMutation.mutateAsync({
                proposalId,
                notes: 'Submitted for approval'
            });
            toast.success('Proposal submitted for approval');
        } catch (error) {
            toast.error('Failed to submit proposal');
            console.error('Submit error:', error);
        }
    };

    // Transform workflow steps to match the expected format
    const proposalWithWorkflow = useMemo(() => {
        if (!selectedProposal) return null;

        // Define the type for steps
        interface WorkflowStepFormatted {
            step: string;
            status: 'completed' | 'in_progress' | 'pending';
            timestamp?: string;
            approver?: string;
            comments?: string;
        }

        // If no workflow instance ID, show a message for draft proposals
        let steps_completed: WorkflowStepFormatted[] = [];
        
        if (selectedProposal.workflow_instance_id && workflowStatus?.steps) {
            steps_completed = workflowStatus.steps.map(step => ({
                step: step.step_name,
                status: step.status === 'completed' ? 'completed' : 
                        step.status === 'pending' ? 'in_progress' : 
                        'pending' as 'completed' | 'in_progress' | 'pending',
                timestamp: step.completed_at ? new Date(step.completed_at).toLocaleString() : undefined,
                approver: step.assigned_to_name || step.assigned_to,
                comments: step.comments || step.decision
            }));
        } else if (selectedProposal.status === 'draft') {
            // For draft proposals, show a pending workflow message
            steps_completed = [{
                step: 'Awaiting Submission',
                status: 'pending' as const,
                approver: 'Not yet assigned',
                comments: 'Proposal needs to be submitted to start the approval workflow'
            }];
        }

        return {
            ...selectedProposal,
            steps_completed,
            // Map other fields to match expected format
            proposal_no: selectedProposal.proposal_no,
            amount: selectedProposal.total_cost || selectedProposal.budget_base,
            department: selectedProposal.workspace_name || selectedProposal.department_name,
            submitted_date: selectedProposal.submitted_at ? 
                new Date(selectedProposal.submitted_at).toLocaleDateString() : 
                selectedProposal.created_at ? 
                new Date(selectedProposal.created_at).toLocaleDateString() : 
                'Recently',
            roi_analysis: selectedProposal.payback_roi,
            onSubmit: handleSubmit  // Add submit handler
        };
    }, [selectedProposal, workflowStatus, handleSubmit]);

    return (
        <ProposalDetailsPanel proposal={proposalWithWorkflow as any} />
    );
};