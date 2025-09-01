import { fetchClient } from '@/src/utils/api-client';
import { useMutation, useQueryClient } from '@tanstack/react-query';

export interface CreateCapexRequest {
  name: string;
  description: string;
  justification: string;
  payback_roi?: string;
  proposal_no?: string;  // Changed from proposal_number to match backend
  category: string;
  aop_project_id?: string; // UUID format
  amount: number;
  cost_breakdown?: string;  // Will be parsed as JSON if needed
  status?: string;
}

export interface CreateAndSubmitCapexRequest extends CreateCapexRequest {
  notes?: string; // Optional notes for submission
  submit_immediately?: boolean; // Flag to control if we submit after creation
  files?: File[]; // Optional files to upload with the proposal
}

export interface CreateAndSubmitCapexResponse {
  success: boolean;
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
    mutationKey: ['create-and-submit-capex'],
    mutationFn: async (data): Promise<CreateAndSubmitCapexResponse> => {
      const { submit_immediately = true, notes, files, ...createData } = data;

      // Step 1: Create the proposal with optional files
      let createResponse;
      
      if (files && files.length > 0) {
        // Send as multipart form data with files
        const formData = new FormData();
        
        // Add the JSON data as a 'data' field
        formData.append('data', JSON.stringify(createData));
        
        // Add files
        files.forEach((file) => {
          formData.append('files', file);
        });

        createResponse = await fetchClient('/finance/capex/proposals', {
          method: 'POST',
          body: formData,
          // Don't set Content-Type header - let the browser set it with boundary
        });
      } else {
        // Send as JSON (existing behavior)
        createResponse = await fetchClient('/finance/capex/proposals', {
          method: 'POST',
          body: JSON.stringify(createData),
        });
      }

      if (!createResponse.ok) {
        let errorMessage = 'Failed to create CapEx proposal';
        try {
          const errorData = await createResponse.json();
          // Handle different error response formats
          errorMessage = errorData.detail || errorData.message || errorData.error || errorMessage;
        } catch (e) {
          // Response might not be JSON
          errorMessage = `HTTP ${createResponse.status}: ${createResponse.statusText}`;
        }
        throw new Error(errorMessage);
      }

      let createdProposal;
      try {
        createdProposal = await createResponse.json();
      } catch (error) {
        throw new Error(`Failed to parse create response as JSON: ${error instanceof Error ? error.message : String(error)}`);
      }

      // Step 2: Submit if requested (default behavior)
      if (submit_immediately) {
        const submitResponse = await fetchClient(
          `/finance/capex/proposals/${createdProposal.data.proposal.id}/submit`,
          {
            method: 'POST',
            body: JSON.stringify({ notes: notes || 'Submitted via CapEx IQ' }),
          }
        );

        if (!submitResponse.ok) {
          // Proposal was created but submission failed
          // Still return the created proposal but with draft status
          console.warn(`Proposal created but submission failed: ${submitResponse.status} ${submitResponse.statusText}`);
          return {
            ...createdProposal,
            status: 'draft',
          };
        }

        let submittedProposal;
        try {
          submittedProposal = await submitResponse.json();
        } catch (error) {
          // If we can't parse the submit response, return the created proposal
          console.warn(`Failed to parse submit response: ${error instanceof Error ? error.message : String(error)}`);
          return {
            ...createdProposal,
            status: 'submitted', // Assume it was submitted since the response was OK
          };
        }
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