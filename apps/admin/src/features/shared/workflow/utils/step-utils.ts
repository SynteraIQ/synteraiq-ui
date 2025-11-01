import { WorkflowStatus, WorkflowStep } from "@/src/features/shared/workflow/model/types";

export const buildFormattedWorkflowSteps = (steps: WorkflowStep[] = [], status?: "draft" | string): WorkflowStep[] => {
    if (status === "draft") {
        return [{
            step_id: 'awaiting_submission',
            step_name: 'Awaiting Submission',
            status: WorkflowStatus.PENDING,
            metadata: {
                comments: 'Proposal needs to be submitted to start the approval workflow'
            }
        }];
    }

    return steps;
};

