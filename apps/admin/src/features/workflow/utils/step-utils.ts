import { WorkflowStep, WorkflowStepFormatted } from "@/src/features/workflow/model/types";

export const formatWorkflowSteps = (steps: WorkflowStep[]): WorkflowStepFormatted[] => {
    return steps.map(step => ({
        step: step.step_name,
        status: step.status === 'pending' ? 'in_progress' : step.status,
        timestamp: step.completed_at ? new Date(step.completed_at).toLocaleString() : undefined,
        approver: step.assigned_to_name || step.assigned_to,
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