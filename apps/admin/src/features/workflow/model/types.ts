import { ProposalStatus } from "../../proposals/ui/ProposalsList/ProposalsListFilters/use-proposal-filters";

export const WorkflowStatus = {
    PENDING: 'pending', // pending_approval
    RUNNING: 'running', // in_progress
    COMPLETED: 'completed', // approved
    FAILED: 'failed', // rejected
    SKIPPED: 'skipped', // skipped
    WAITING: 'waiting', // on_hold
    PAUSED: 'paused', // on_hold
} as const;




export type WorkflowStatus = typeof WorkflowStatus[keyof typeof WorkflowStatus];


export interface WorkflowStep {
    id?: string;
    step_id: string;
    step_name: string;
    status: WorkflowStatus;
    started_at?: string;
    completed_at?: string;
    assigned_to?: string;
    comments?: string;
    decision?: string;
    metadata?: Record<string, any>
}



    