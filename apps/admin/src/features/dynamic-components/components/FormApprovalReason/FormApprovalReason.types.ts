export interface FormApprovalReasonProps {
    /**
     * Action to perform (approve/reject/hold/release)
     */
    action: string;

    /**
     * ID of the proposal (maps to approvalId in the actual form)
     */
    proposal_id: string;

    /**
     * Workflow run ID for Temporal signal
     */
    workflow_run_id?: string;

    /**
     * Step ID for Temporal signal
     */
    step_id?: string;
}
