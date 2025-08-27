export interface WorkflowStep {
    step_id: string;
    step_name: string;
    status: 'pending' | 'completed' | 'failed' | 'skipped';
    completed_at?: string;
    comments?: string;
    decision?: string;
    metadata?: {
        assigned_to?: string;
        created_at?: string;
        updated_at?: string;
        is_active?: boolean;
        can_approve?: boolean;
    }
}

export type WorkflowStepFormatted = {
    step: string;
    status: 'in_progress' | 'completed' | 'failed' | 'skipped';
    assignedOn?: string | null;
    completedOn?: string | null;
    approver?: string;
    comments?: string;
    decision?: string;
}
