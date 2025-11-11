import { FormProposal as CapexFormProposal } from '@/src/features/capex/proposals/ui/FormProposal';
import { FormProposalProps } from './FormProposal.types';

/**
 * Dynamic component wrapper for the CapEx FormProposal component.
 * Allows the form to be used as a dynamic component with optional proposal_id for editing.
 */
export const FormProposal = ({ proposal_id }: FormProposalProps) => {
    return (
        <CapexFormProposal
            proposalIdToEdit={proposal_id}
        />
    );
};
