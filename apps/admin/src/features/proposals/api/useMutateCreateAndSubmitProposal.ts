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
      const { submit_immediately = true, notes, ...createData } = data;

      // Use combined endpoint if submitting immediately
      if (submit_immediately) {
        // Use the create-and-submit endpoint for atomic operation
        const requestBody = {
          ...createData,
          notes: notes || 'Submitted via CapEx IQ',
        };

        const response = await fetchClient('/finance/capex/proposals/create-and-submit', {
          method: 'POST',
          body: JSON.stringify(requestBody),
        });

        if (!response.ok) {
          let errorMessage;
          try {
            const errorData = await response.json();
            // Use backend error message directly without adding our own prefix
            errorMessage = errorData.message || errorData.detail || errorData.error;
            
            // Only use fallback if no backend message available
            if (!errorMessage) {
              errorMessage = `Request failed with status ${response.status}`;
            }
          } catch (e) {
            // Response might not be JSON or couldn't be parsed
            errorMessage = `HTTP ${response.status}: ${response.statusText}`;
          }
          throw new Error(errorMessage);
        }

        let result;
        try {
          result = await response.json();
        } catch (error) {
          throw new Error(`Failed to parse response as JSON: ${error instanceof Error ? error.message : String(error)}`);
        }
        
        return result;
      } else {
        // Only create as draft without submitting
        const createResponse = await fetchClient('/finance/capex/proposals', {
          method: 'POST',
          body: JSON.stringify(createData),
        });

        if (!createResponse.ok) {
          let errorMessage;
          try {
            const errorData = await createResponse.json();
            // Use backend error message directly without adding our own prefix
            errorMessage = errorData.message || errorData.detail || errorData.error;
            
            // Only use fallback if no backend message available
            if (!errorMessage) {
              errorMessage = `Request failed with status ${createResponse.status}`;
            }
          } catch (e) {
            // Response might not be JSON or couldn't be parsed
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

        return createdProposal;
      }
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