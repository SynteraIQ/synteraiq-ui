import { Proposal, ProposalWithSteps } from "./types";

export const mapProposalToProposalWithSteps = (proposal: Proposal): ProposalWithSteps => {
    return {
        ...proposal,
        steps_completed: []
    }
}