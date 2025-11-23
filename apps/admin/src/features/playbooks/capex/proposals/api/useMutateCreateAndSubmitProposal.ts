import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { getErrorMessage } from '@synteraiq/design-system';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { buildProposalEndpoint } from '@/src/features/platform/common/utils/api-url-builder';
import { usePlaybookRoute } from '@/src/features/platform/playbooks/providers/PlaybookRouteContext';

/**
 * Creates FormData for the CapEx proposals API endpoint
 * 
 * API Specification:
 * POST /api/v1/finance/capex/proposals
 * Content-Type: multipart/form-data
 * Authorization: Bearer <token>
 * 
 * Request Format:
 * - data field: JSON string containing proposal information  
 * - files field: Optional file uploads (multiple files supported)
 * 
 * Example FormData structure:
 * ```
 * FormData {
 *   data: '{"name":"Project Alpha","amount":100,"description":"..."}',
 *   files: File1,
 *   files: File2,
 *   ...
 * }
 * ```
 */
export const createProposalFormData = (
  proposalData: CreateCapexRequest,
  files?: File[]
): FormData => {
  const formData = new FormData();

  // Extract playbook_id to send as separate form field (backend expects it as Form field, not in JSON)
  const { playbook_id, ...restData } = proposalData;

  // Add the JSON data as a 'data' field (required)
  formData.append('data', JSON.stringify(restData));

  // Add playbook_id as separate form field (REQUIRED by backend)
  if (playbook_id) {
    formData.append('playbook_id', playbook_id);
  }

  // Add files if present (optional)
  if (files && files.length > 0) {
    files.forEach((file) => {
      formData.append('files', file);
    });
  }

  return formData;
};

/**
 * CapEx Proposal creation request payload
 * This will be JSON.stringify'ed and sent in the 'data' field of FormData
 */
export interface CreateCapexRequest {
  name: string;                    // Proposal name
  description: string;             // Detailed description
  justification: string;           // Business justification
  payback_roi?: string;           // Expected ROI (e.g., "15% over 2 years")
  proposal_no?: string;           // Optional proposal number (auto-generated if not provided)
  category: string;               // 'budgeted' or 'unbudgeted'
  aop_project_id?: string;        // UUID of associated AOP project (for budgeted)
  amount: number;                 // Budget amount in lacs
  cost_breakdown?: string;        // Optional cost breakdown details
  status?: string;                // Proposal status
  workflow_definition_id?: string; // Workflow definition ID from useFetchCapexWorkflow
  playbook_id?: string;           // Playbook ID (required by backend)
  department_id?: string;         // Department ID (optional, auto-populated from user)
  cross_util_type?: 'none' | 'internal' | 'external'; // Cross-utilization type
  cross_util_initiator_selections?: Array<{project_id: string; amount: number; project_name: string}>; // Project selections for internal cross-util
}

export interface CreateAndSubmitCapexRequest extends CreateCapexRequest {
  notes?: string; // Optional notes for submission
  submit_immediately?: boolean; // Flag to control if we submit after creation
  files?: File[]; // Optional files to upload with the proposal
  playbookSlug?: string; // Optional override for playbook slug
  workspaceSlug?: string; // Optional workspace slug
  cross_util_initiator_selections?: Array<{project_id: string; amount: number; project_name: string}>; // For internal cross-util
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
 * 
 * API Specification:
 * - Endpoint: POST /api/v1/finance/capex/proposals
 * - Content-Type: multipart/form-data
 * - Authorization: Bearer <token>
 * - Format: 
 *   - data field: JSON string containing proposal information
 *   - files field: Optional file uploads (multiple files supported)
 */

export const useMutateCreateAndSubmitCapex = () => {
  const queryClient = useQueryClient();

  // Get playbook context from route
  const { playbookSlug: contextPlaybookSlug } = usePlaybookRoute();

  return useMutation<CreateAndSubmitCapexResponse, Error, CreateAndSubmitCapexRequest>({
    mutationKey: ['create-and-submit-capex'],
    mutationFn: async (data): Promise<CreateAndSubmitCapexResponse> => {
      const { submit_immediately = true, notes, files, playbookSlug: overridePlaybookSlug, workspaceSlug, cross_util_initiator_selections, ...createData } = data;

      // Use override if provided, otherwise use context
      const playbookSlug = overridePlaybookSlug || contextPlaybookSlug;

      if (!playbookSlug) {
        throw new Error('playbookSlug is required to create a proposal');
      }

      // Include cross_util_initiator_selections in createData (it was destructured out above)
      const createPayload = cross_util_initiator_selections
        ? { ...createData, cross_util_initiator_selections }
        : createData;

      // Step 1: Create the proposal - always use multipart/form-data as per API spec
      const formData = createProposalFormData(createPayload, files);

      // Build slug-based endpoint for creation
      const createEndpoint = buildProposalEndpoint(playbookSlug, undefined, workspaceSlug);

      const createResponse = await fetchClient(createEndpoint, {
        method: 'POST',
        body: formData,
        // Don't set Content-Type header - let the browser set it with boundary
      });

      if (!createResponse.ok) {
        let errorMessage = 'Failed to create CapEx proposal';
        try {
          const errorData = await createResponse.json();
          // Handle different error response formats
          // Check if detail is an object with a message property
          console.log('errorData', errorData);
          errorMessage = getErrorMessage(errorData, errorMessage);
          console.log('errorData', errorMessage);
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
        // Build slug-based endpoint for submission
        const submitEndpoint = buildProposalEndpoint(playbookSlug, `${createdProposal.data.proposal.id}/submit`, workspaceSlug);

        // Prepare submission payload
        const submissionPayload: any = {
          notes: notes || 'Submitted via CapEx IQ'
        };

        // Include cross-util selections if provided
        if (cross_util_initiator_selections && cross_util_initiator_selections.length > 0) {
          submissionPayload.cross_util_initiator_selections = cross_util_initiator_selections;
        }

        const submitResponse = await fetchClient(
          submitEndpoint,
          {
            method: 'POST',
            body: JSON.stringify(submissionPayload),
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
      queryClient.invalidateQueries({ queryKey: ['approvals'] });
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