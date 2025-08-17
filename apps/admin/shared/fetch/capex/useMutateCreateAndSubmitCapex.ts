import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/utils/api';
import { CreateCapexRequest } from '@/types/capex/create-capex';

export interface CreateAndSubmitCapexRequest extends CreateCapexRequest {
  notes?: string; // Optional notes for submission
  submit_immediately?: boolean; // Flag to control if we submit after creation
}

export interface CreateAndSubmitCapexResponse {
  id: string;
  proposal_no: string;
  name: string;
  status: string;
  submitted_at?: string;
  workflow_instance_id?: string;
}

/**
 * Combined hook to create and optionally submit a CapEx proposal
 * This handles the full flow from chat conversation to submission
 */
export const useMutateCreateAndSubmitCapex = () => {
  const queryClient = useQueryClient();

  return useMutation<CreateAndSubmitCapexResponse, Error, CreateAndSubmitCapexRequest>({
    mutationFn: async (data): Promise<CreateAndSubmitCapexResponse> => {
      const { submit_immediately = true, notes, ...createData } = data;
      
      // Step 1: Create the proposal
      const createResponse = await fetchClient('/finance/capex/proposals', {
        method: 'POST',
        body: JSON.stringify(createData),
      });

      if (!createResponse.ok) {
        const errorData = await createResponse.json();
        throw new Error(errorData.detail || 'Failed to create CapEx proposal');
      }

      const createdProposal = await createResponse.json();

      // Step 2: Submit if requested (default behavior)
      if (submit_immediately) {
        const submitResponse = await fetchClient(
          `/finance/capex/proposals/${createdProposal.id}/submit`,
          {
            method: 'POST',
            body: JSON.stringify({ notes: notes || 'Submitted via CapEx Advisor' }),
          }
        );

        if (!submitResponse.ok) {
          // Proposal was created but submission failed
          // Still return the created proposal but with draft status
          console.error('Failed to submit proposal, saved as draft');
          return {
            ...createdProposal,
            status: 'draft',
          };
        }

        const submittedProposal = await submitResponse.json();
        return submittedProposal;
      }

      // Return created proposal without submitting
      return createdProposal;
    },
    onSuccess: (data) => {
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ['capex-proposals'] });
      queryClient.invalidateQueries({ queryKey: ['proposals'] });
      queryClient.invalidateQueries({ queryKey: ['capex', 'metrics'] });
      
      // Show success message (you can customize this)
      if (data.status === 'submitted' || data.submitted_at) {
        console.log(`✅ Proposal ${data.proposal_no} submitted successfully`);
      } else {
        console.log(`📝 Proposal ${data.proposal_no} saved as draft`);
      }
    },
    onError: (error) => {
      console.error('Failed to process CapEx proposal:', error);
    },
  });
};