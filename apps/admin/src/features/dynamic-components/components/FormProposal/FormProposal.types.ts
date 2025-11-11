export interface FormProposalProps {
    /**
     * Optional ID of an existing proposal to edit.
     * If provided, the form will load the proposal data for editing.
     * If not provided, the form will be in creation mode.
     */
    proposal_id?: string;
}
