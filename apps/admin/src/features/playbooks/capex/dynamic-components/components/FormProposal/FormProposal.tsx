import { ProposalFormValues } from '@/src/features/playbooks/capex/proposals/model/zod-schemas';
import { FormProposal as CapexFormProposal } from '@/src/features/playbooks/capex/proposals/ui/FormProposal';

/**
 * Dynamic component wrapper for the CapEx FormProposal component.
 * Allows the form to be used as a dynamic component with optional proposal_id for editing.
 */
export const FormProposal = ({ proposal_id, initial_values }: { proposal_id?: string, initial_values?: Partial<ProposalFormValues> }) => {
    return (
        <CapexFormProposal
            proposalIdToEdit={proposal_id}
            initialValues={initial_values as Partial<ProposalFormValues>}
        />
    );
};
