import { WorkflowStatus, WorkflowStep } from "@/src/features/platform/workflow/model/types";

/**
 * Builds formatted workflow steps.
 * 
 * Note: The backend now provides flattened assignment info at step level:
 * - step.assignment_type
 * - step.assigned_to (display string)
 * - step.assigned_to_ids (array of user IDs)
 * 
 * No need for complex extraction logic!
 */
export const buildFormattedWorkflowSteps = (
    steps: WorkflowStep[] = [], 
    status?: "draft" | string,
    usersMap?: Record<string, any>
): WorkflowStep[] => {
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

    // Backend provides flattened assignment info, just return steps as-is
    return steps;
};

