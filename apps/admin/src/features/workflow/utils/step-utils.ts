import { WorkflowStatus, WorkflowStep } from "@/src/features/workflow/model/types";
import { components } from '@/src/types/api.generated';
import { mapBackendStepToWorkflowStep } from '../model/mappers';

type StepRunResponse = components['schemas']['StepRunResponse'];

export const buildFormattedWorkflowSteps = (steps: StepRunResponse[] = [], status?: "draft" | string): WorkflowStep[] => {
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

    // Map backend steps to frontend WorkflowStep format
    return steps.map(step => mapBackendStepToWorkflowStep(step));
};

