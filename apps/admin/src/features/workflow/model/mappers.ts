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

// Helper to safely extract string value from object
const extractStringValue = (value: any): string | undefined => {
    if (typeof value === 'string') return value;
    if (typeof value === 'object' && value !== null) {
        // If it's an object with a name property, use that
        if ('name' in value && typeof value.name === 'string') {
            return value.name;
        }
        // If it's an object with assignee property, use that
        if ('assignee' in value && typeof value.assignee === 'string') {
            return value.assignee;
        }
    }
    return undefined;
};

// Map backend StepRunResponse to frontend WorkflowStep
export const mapBackendStepToWorkflowStep = (backendStep: StepRunResponse): WorkflowStep => {
    // Since backend doesn't send metadata, we'll extract from input_data or output_data
    const stepData = backendStep.output_data || backendStep.input_data || {};
    
    return {
        id: backendStep.id,
        step_id: backendStep.step_id,
        step_name: backendStep.step_name,
        status: mapBackendWorkflowStatus(backendStep.status),
        started_at: backendStep.started_at ?? undefined,
        completed_at: backendStep.completed_at ?? undefined,
        
        // Extract assigned_to safely, handling objects
        assigned_to: extractStringValue(stepData.assigned_to) || 
                    extractStringValue(stepData.assignee) ||
                    extractStringValue(stepData.approver),
        
        comments: typeof stepData.comments === 'string' ? stepData.comments : undefined,
        decision: typeof stepData.decision === 'string' ? stepData.decision : undefined,
        
        // Don't pass raw metadata that might contain objects
        metadata: {},
        
        // Map additional fields from step data if available
        due_date: typeof stepData.due_date === 'string' ? stepData.due_date : undefined,
        is_overdue: typeof stepData.is_overdue === 'boolean' ? stepData.is_overdue : undefined,
        completion_percentage: typeof stepData.completion_percentage === 'number' ? stepData.completion_percentage : undefined,
        approved_by: extractStringValue(stepData.approved_by),
        approved_at: typeof stepData.approved_at === 'string' ? stepData.approved_at : undefined,
        rejection_reason: backendStep.error_message || (typeof stepData.rejection_reason === 'string' ? stepData.rejection_reason : undefined),
        conditions: Array.isArray(stepData.conditions) ? stepData.conditions.filter(c => typeof c === 'string') : undefined,
        actions_taken: Array.isArray(stepData.actions_taken) ? stepData.actions_taken.filter(a => typeof a === 'string') : undefined,
        dependencies: Array.isArray(stepData.dependencies) ? stepData.dependencies.filter(d => typeof d === 'string') : undefined,
        is_parallel: typeof stepData.is_parallel === 'boolean' ? stepData.is_parallel : undefined,
        escalation_level: typeof stepData.escalation_level === 'number' ? stepData.escalation_level : undefined,
        sla_status: stepData.sla_status === 'on_track' || stepData.sla_status === 'at_risk' || stepData.sla_status === 'breached' ? stepData.sla_status : undefined
    };
}