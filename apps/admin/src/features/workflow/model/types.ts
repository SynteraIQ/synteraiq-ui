export interface WorkflowStep {
    step_id: string;
    step_name: string;
    status: 'pending' | 'completed' | 'failed' | 'skipped';
    assigned_to?: string;
    assigned_to_name?: string;
    completed_by?: string;
    completed_by_name?: string;
    completed_at?: string;
    comments?: string;
    decision?: string;
}

export type WorkflowStepFormatted = {
    step: string;
    status: 'in_progress' | 'completed' | 'failed' | 'skipped';
    timestamp?: string;
    approver?: string;
    comments?: string;
    decision?: string;
}
