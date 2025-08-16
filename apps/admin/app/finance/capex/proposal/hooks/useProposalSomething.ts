import { useState, useEffect } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';

// Example hook for proposal-related functionality
export interface ProposalData {
  id: string;
  title: string;
  amount: number;
  status: 'draft' | 'submitted' | 'approved' | 'rejected';
  category: 'budgeted' | 'unbudgeted';
  createdAt: string;
  updatedAt: string;
}

export function useProposalData(proposalId?: string) {
  const [isInitialized, setIsInitialized] = useState(false);

  // Fetch proposal data
  const { data, isLoading, error } = useQuery({
    queryKey: ['proposal', proposalId],
    queryFn: async () => {
      if (!proposalId) return null;
      
      // Mock data for now - replace with actual API call
      const mockProposal: ProposalData = {
        id: proposalId,
        title: 'Infrastructure Modernization',
        amount: 500000,
        status: 'draft',
        category: 'budgeted',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      
      return mockProposal;
    },
    enabled: !!proposalId,
  });

  useEffect(() => {
    if (data) {
      setIsInitialized(true);
    }
  }, [data]);

  return {
    proposal: data,
    isLoading,
    error,
    isInitialized,
  };
}

export function useProposalActions() {
  // Save proposal
  const saveMutation = useMutation({
    mutationFn: async (data: Partial<ProposalData>) => {
      // Replace with actual API call
      console.log('Saving proposal:', data);
      return { success: true, id: 'new-proposal-id' };
    },
  });

  // Submit proposal for approval
  const submitMutation = useMutation({
    mutationFn: async (proposalId: string) => {
      // Replace with actual API call
      console.log('Submitting proposal:', proposalId);
      return { success: true };
    },
  });

  // Delete proposal
  const deleteMutation = useMutation({
    mutationFn: async (proposalId: string) => {
      // Replace with actual API call
      console.log('Deleting proposal:', proposalId);
      return { success: true };
    },
  });

  return {
    saveProposal: saveMutation.mutateAsync,
    submitProposal: submitMutation.mutateAsync,
    deleteProposal: deleteMutation.mutateAsync,
    isSaving: saveMutation.isPending,
    isSubmitting: submitMutation.isPending,
    isDeleting: deleteMutation.isPending,
  };
}

// Hook for managing proposal validation
export function useProposalValidation(proposal?: ProposalData) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isValid, setIsValid] = useState(false);

  useEffect(() => {
    if (!proposal) {
      setIsValid(false);
      return;
    }

    const newErrors: Record<string, string> = {};

    // Validation rules
    if (!proposal.title || proposal.title.trim().length < 3) {
      newErrors.title = 'Title must be at least 3 characters';
    }

    if (proposal.amount <= 0) {
      newErrors.amount = 'Amount must be greater than 0';
    }

    if (proposal.amount > 10000000) {
      newErrors.amount = 'Amount exceeds maximum limit of $10M';
    }

    setErrors(newErrors);
    setIsValid(Object.keys(newErrors).length === 0);
  }, [proposal]);

  return {
    errors,
    isValid,
    validate: () => isValid,
  };
}