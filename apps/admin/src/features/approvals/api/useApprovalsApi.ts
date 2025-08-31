/**
 * Approvals API hooks with proper type safety
 * 
 * This file demonstrates the recommended pattern for API integration:
 * 1. Import generated types from OpenAPI
 * 2. Create typed hooks with React Query
 * 3. Handle loading, error, and data states
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
import { parseErrorResponse } from '@/src/utils/error-handler';

import type { paths, components } from '../model/generated-types';
import { Approval } from '../model/types';

// Use local Approval type which has more comprehensive fields than generated ApprovalResponse
// Generated ApprovalResponse can be used for backend transformation if needed
type GeneratedApprovalResponse = components['schemas']['ApprovalResponse'];

// Define custom types for API responses not fully covered in generated types
interface ApprovalsMetadata {
  departments: string[];
  statuses: Array<{
    value: string;
    label: string;
    count: number;
  }>;
  stages: string[];
  time_ranges: Array<{
    value: string;
    label: string;
  }>;
  summary: {
    total_approvals: number;
    total_requested: number;
    total_available: number;
    avg_days_pending: number;
  };
}

interface ApprovalsListParams {
  page?: number;
  page_size?: number;
  department?: string;
  status?: string;
  search?: string;
  time_range?: string;
}

interface ApprovalsListResponse {
  items: Approval[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

/**
 * Hook to fetch approvals metadata (filter options)
 */
export const useApprovalMetadata = () => {
  return useQuery<ApprovalsMetadata>({
    queryKey: ['approvals', 'metadata'],
    queryFn: async () => {
      const response = await fetchClient('/finance/capex/approvals/metadata');
      
      if (!response.ok) {
        throw new Error('Failed to fetch approvals metadata');
      }
      
      return response.json();
    },
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
    gcTime: 10 * 60 * 1000,   // Keep in cache for 10 minutes
    retry: false,              // Don't retry on failure
  });
};

/**
 * Hook to fetch approvals list with filters
 */
export const useApprovalList = (params: ApprovalsListParams = {}) => {
  const queryKey = ['approvals', 'list', params];
  
  return useQuery<ApprovalsListResponse>({
    queryKey,
    queryFn: async () => {
      const queryParams = new URLSearchParams();
      
      // Add parameters only if they exist
      if (params.page) queryParams.set('page', params.page.toString());
      if (params.page_size) queryParams.set('page_size', params.page_size.toString());
      if (params.department && params.department !== 'all') {
        queryParams.set('department', params.department);
      }
      if (params.status && params.status !== 'all') {
        queryParams.set('status', params.status);
      }
      if (params.search) queryParams.set('search', params.search);
      if (params.time_range && params.time_range !== 'all') {
        queryParams.set('time_range', params.time_range);
      }
      
      const response = await fetchClient(`/finance/capex/approvals?${queryParams}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch approvals');
      }
      
      return response.json();
    },
    placeholderData: (previousData) => previousData, // Keep previous data while fetching new page
  });
};

/**
 * Hook to approve/reject an approval
 */
export const useApprovalAction = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ 
      approvalId, 
      action, 
      comment 
    }: { 
      approvalId: string; 
      action: 'approve' | 'reject' | 'hold';
      comment?: string;
    }) => {
      const response = await fetchClient(`/finance/capex/approvals/${approvalId}/${action}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ comment }),
      });
      
      if (!response.ok) {
        const error = await parseErrorResponse(response, `Failed to ${action} approval`);
        throw error;
      }
      
      return response.json();
    },
    onSuccess: () => {
      // Invalidate and refetch approvals list
      queryClient.invalidateQueries({ queryKey: ['approvals'] });
    },
  });
};

/**
 * Combined hook for approvals page
 * This provides all data and actions needed for the approvals list
 */
export const useApprovalsPage = (filters: ApprovalsListParams = {}) => {
  const metadata = useApprovalMetadata();
  const approvals = useApprovalList(filters);
  const approvalAction = useApprovalAction();
  
  return {
    // Metadata for filters
    metadata: metadata.data,
    isLoadingMetadata: metadata.isLoading,
    metadataError: metadata.error,
    
    // Approvals list
    approvals: approvals.data?.items || [],
    totalApprovals: approvals.data?.total || 0,
    currentPage: approvals.data?.page || 1,
    totalPages: approvals.data?.total_pages || 1,
    isLoadingApprovals: approvals.isLoading,
    approvalsError: approvals.error,
    
    // Actions
    approveItem: (id: string, comment?: string) => 
      approvalAction.mutate({ approvalId: id, action: 'approve', comment }),
    rejectItem: (id: string, comment?: string) => 
      approvalAction.mutate({ approvalId: id, action: 'reject', comment }),
    holdItem: (id: string, comment?: string) => 
      approvalAction.mutate({ approvalId: id, action: 'hold', comment }),
    isProcessingAction: approvalAction.isPending,
    
    // Refetch functions
    refetchMetadata: metadata.refetch,
    refetchApprovals: approvals.refetch,
  };
};

// Backward compatibility aliases (deprecated - use standardized names above)
export const useApprovalsMetadata = useApprovalMetadata;
export const useApprovalsList = useApprovalList;