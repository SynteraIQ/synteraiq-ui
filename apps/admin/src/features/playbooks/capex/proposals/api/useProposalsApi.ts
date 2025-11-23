/**
 * Consolidated Proposals API hooks
 * 
 * This file provides all proposal-related API operations in one place:
 * - Fetching proposals list and single proposal
 * - Creating, updating, and submitting proposals
 * - Autofill, upload, and similarity features
 * - Metrics and history
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { Proposal } from '../model/types';
import { useFetchCapexProposals } from './useFetchCapexProposals';
import { useMutateCreateAndSubmitCapex } from './useMutateCreateAndSubmitProposal';
import { useMutateUpdateCapex } from './useMutateUpdateProposal';
import { useMutateSubmitProposal } from './useMutateSubmitProposal';

// Re-export existing hooks for backward compatibility
export { useChatTurn, useChatAction } from './useCapexChat';
export { useCapexHistory } from './useCapexHistory';
export { useCapexMetrics } from './useCapexMetrics';
export { useCapexSimilar } from './useCapexSimilar';
export { useCapexUpload } from './useCapexUpload';
export { useFetchCapexProposals } from './useFetchCapexProposals';
export { useFetchSingleCapexProposal } from './useFetchSingleCapexProposal';
export { useLatestProposalSession } from './useLatestProposalSession';
export { useMutateCapexAutofill } from './useMutateCapexAutofill';
export { useMutateCreateAndSubmitCapex } from './useMutateCreateAndSubmitProposal';
export { useMutateSubmitProposal } from './useMutateSubmitProposal';
export { useMutateUpdateCapex } from './useMutateUpdateProposal';
export {
  useProposalAttachments,
  useDownloadProposalAttachments,
  downloadProposalAttachment,
} from './useProposalAttachments';

// Standardized naming following use{Feature}{Action} pattern
export { useChatTurn as useProposalChatTurn, useChatAction as useProposalChatAction } from './useCapexChat';
export { useCapexHistory as useProposalHistory } from './useCapexHistory';
export { useCapexMetrics as useProposalMetrics } from './useCapexMetrics';
export { useCapexSimilar as useProposalSimilar } from './useCapexSimilar';
export { useCapexUpload as useProposalUpload } from './useCapexUpload';
export { useFetchCapexProposals as useProposalsList } from './useFetchCapexProposals';
export { useFetchSingleCapexProposal as useProposal } from './useFetchSingleCapexProposal';
export { useLatestProposalSession as useProposalLatestSession } from './useLatestProposalSession';
export { useMutateCapexAutofill as useProposalAutofill } from './useMutateCapexAutofill';
export { useMutateCreateAndSubmitCapex as useProposalCreateAndSubmit } from './useMutateCreateAndSubmitProposal';
export { useMutateSubmitProposal as useProposalSubmit } from './useMutateSubmitProposal';
export { useMutateUpdateCapex as useProposalUpdate } from './useMutateUpdateProposal';

/**
 * Combined hook for proposals page
 * Provides all data and actions needed for the proposals list
 */
export const useProposalsPage = (filters = {}) => {
  const proposals = useFetchCapexProposals();
  const createProposal = useMutateCreateAndSubmitCapex();
  const updateProposal = useMutateUpdateCapex('');
  const submitProposal = useMutateSubmitProposal();
  
  return {
    // Data
    proposals: proposals.data?.items || [],
    isLoadingProposals: proposals.isLoading,
    proposalsError: proposals.error,
    
    // Actions
    createProposal: createProposal.mutate,
    updateProposal: (proposalId: string, data: any) => updateProposal.mutate(data),
    submitProposal: submitProposal.mutate,
    isProcessingAction: createProposal.isPending || updateProposal.isPending || submitProposal.isPending,
    
    // Refetch
    refetchProposals: proposals.refetch,
  };
};