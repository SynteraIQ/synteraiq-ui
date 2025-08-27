import { WorkflowStep, WorkflowStepFormatted } from "@/src/features/workflow/model/types";
import { formatDate } from "@synteraiq/design-system";

const getAssignedOn = (metadata: WorkflowStep['metadata']) => {
    const date = metadata?.updated_at || metadata?.created_at;
    console.log('metadata', metadata);
    if (!date) {
        return undefined;
    }

    // Use updated_at if available to represent when the step was last updated (e.g. changed status), otherwise use created_at
    return formatDate(date);
}

export const formatWorkflowSteps = (steps: WorkflowStep[]): WorkflowStepFormatted[] => {
    console.log('steps 2', steps);
    return steps.map(step => ({
        step: step.step_name,
        status: step.status === 'pending' ? 'in_progress' : step.status,
        assignedOn: getAssignedOn(step.metadata),
        completedOn: step.metadata?.updated_at ? formatDate(step.metadata.updated_at) : undefined,
        approver: step.metadata?.assigned_to,
        comments: step.comments || step.decision,
    }));
}

export const buildFormattedWorkflowSteps = (steps: WorkflowStep[] = [], status?: "draft" | string): WorkflowStepFormatted[] => {
    if (status === "draft") {
        return [{
            step: 'Awaiting Submission',
            status: 'in_progress',
            approver: 'Not yet assigned',
            comments: 'Proposal needs to be submitted to start the approval workflow'
        }];
    }

    return formatWorkflowSteps(steps);
};