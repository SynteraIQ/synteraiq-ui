import { ProposalStatus } from "@/src/features/proposals/model/types";
import { WorkflowStatus, WorkflowStep } from "@/src/features/workflow/model/types";
import { components } from '@/src/types/api.generated';

type StepRunResponse = components['schemas']['StepRunResponse'];

export const mapWorkflowStatusToProposalStatus = (status: WorkflowStatus): ProposalStatus | undefined => {

    switch(status) {
        case WorkflowStatus.PENDING:
            return ProposalStatus.PENDING_APPROVAL;
        case WorkflowStatus.RUNNING:
            return ProposalStatus.IN_PROGRESS;
        case WorkflowStatus.COMPLETED:
            return ProposalStatus.APPROVED;
        case WorkflowStatus.FAILED:
            return ProposalStatus.REJECTED;
        case WorkflowStatus.SKIPPED:
            return ProposalStatus.SKIPPED;
        case WorkflowStatus.WAITING:
        case WorkflowStatus.PAUSED:
            return ProposalStatus.ON_HOLD;
        default:
            return undefined
    }
}

// Map backend workflow status to frontend workflow status
export const mapBackendWorkflowStatus = (backendStatus: string): WorkflowStatus => {
    switch(backendStatus) {
        case 'pending':
            return WorkflowStatus.PENDING;
        case 'running':
            return WorkflowStatus.RUNNING;
        case 'completed':
            return WorkflowStatus.COMPLETED;
        case 'failed':
            return WorkflowStatus.FAILED;
        case 'cancelled':
            return WorkflowStatus.FAILED; // Map cancelled to failed for UI purposes
        case 'suspended':
            return WorkflowStatus.PAUSED;
        default:
            console.warn(`Unknown backend workflow status: ${backendStatus}`);
            return WorkflowStatus.PENDING;
    }
}

// Map backend StepRunResponse to frontend WorkflowStep
export const mapBackendStepToWorkflowStep = (backendStep: StepRunResponse): WorkflowStep => {
    return {
        id: backendStep.id,
        step_id: backendStep.step_id,
        step_name: backendStep.step_name,
        status: mapBackendWorkflowStatus(backendStep.status),
        started_at: backendStep.started_at ?? undefined,
        completed_at: backendStep.completed_at ?? undefined,
        assigned_to: backendStep.metadata?.assigned_to as string,
        comments: backendStep.metadata?.comments as string,
        decision: backendStep.metadata?.decision as string,
        metadata: backendStep.metadata || {},
        
        // Map additional fields from metadata if available
        due_date: backendStep.metadata?.due_date as string,
        is_overdue: backendStep.metadata?.is_overdue as boolean,
        completion_percentage: backendStep.metadata?.completion_percentage as number,
        approved_by: backendStep.metadata?.approved_by as string,
        approved_at: backendStep.metadata?.approved_at as string,
        rejection_reason: backendStep.error_message || backendStep.metadata?.rejection_reason as string,
        conditions: backendStep.metadata?.conditions as string[],
        actions_taken: backendStep.metadata?.actions_taken as string[],
        dependencies: backendStep.metadata?.dependencies as string[],
        is_parallel: backendStep.metadata?.is_parallel as boolean,
        escalation_level: backendStep.metadata?.escalation_level as number,
        sla_status: backendStep.metadata?.sla_status as 'on_track' | 'at_risk' | 'breached'
    };
}