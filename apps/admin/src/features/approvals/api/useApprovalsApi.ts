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
import { Approval, ApprovalListItem } from '../model/types';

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

// Enhanced approval list response from backend API
interface EnhancedApprovalsListResponse {
  success: boolean;
  data: ApprovalListItem[];
  message: string;
  timestamp: string;
}

// Helper function to convert ApprovalListItem to existing Approval format
const convertApprovalListItem = (item: ApprovalListItem): Approval => {
  const proposalDetails = item.proposal_details;
  const workflowContext = item.workflow_context;
  
  return {
    id: item.id,
    proposal_id: proposalDetails?.proposal_id || item.id,
    project_name: proposalDetails?.aop_project_name || undefined,
    workflow_run_id: item.workflow_run_id,
    proposal_name: proposalDetails?.proposal_name || workflowContext?.proposal_name || 'Unknown',
    department: proposalDetails?.department_name || workflowContext?.category || '',
    amount: workflowContext?.approval_amount || workflowContext?.amount || 0,
    
    // Enhanced amount display fields
    amount_display: proposalDetails?.budget_requested_display,
    amount_in_inr: proposalDetails?.budget_requested || workflowContext?.amount,
    
    // Status fields
    status: item.status,
    priority: item.priority || proposalDetails?.priority || workflowContext?.priority || 'medium',
    priority_display: item.priority_display || proposalDetails?.priority_display,
    
    // Timeout and urgency
    is_overdue: item.sla_status === 'breached',
    
    // Progress tracking
    current_step: proposalDetails?.current_step || undefined,
    total_steps: proposalDetails?.total_steps || undefined,
    progress_percentage: proposalDetails?.progress_percentage,
    
    // Approval hierarchy
    next_approver: item.next_approver,
    
    // Existing fields
    requester_name: proposalDetails?.requester_name,
    request_date: proposalDetails?.submitted_at || item.submission_date,
    due_date: item.due_date,
    submitted_at: proposalDetails?.submitted_at || item.submission_date,
    days_pending: item.days_pending || 0,
    budget_available: proposalDetails?.budget_available,
    current_stage: proposalDetails?.workflow_stage,
    current_step_name: proposalDetails?.current_step_name || item.step_name,
    description: proposalDetails?.description,
    created_at: proposalDetails?.submitted_at || item.submission_date,
    step_run_id: item.step_run_id,
    step_name: item.step_name,
    
    // Enhanced proposal details
    proposal_details: proposalDetails ? {
      proposal_id: proposalDetails.proposal_id,
      proposal_no: proposalDetails.proposal_no,
      category: proposalDetails.category || workflowContext?.category || '',
      category_display: proposalDetails.category_display || workflowContext?.category || '',
      budget_available: proposalDetails.budget_available || 0,
      budget_available_display: proposalDetails.budget_available_display || '₹0',
      budget_requested: proposalDetails.budget_requested || workflowContext?.amount || 0,
      budget_requested_display: proposalDetails.budget_requested_display || `₹${(workflowContext?.amount || 0).toLocaleString()}`,
      aop_project_id: proposalDetails.aop_project_id,
      aop_project_name: proposalDetails.aop_project_name,
      aop_project_no: proposalDetails.aop_project_no,
      wbs_number: proposalDetails.wbs_number,
      department_id: proposalDetails.department_id,
      department_name: proposalDetails.department_name,
      fiscal_year: proposalDetails.fiscal_year || new Date().getFullYear(),
      cost_breakdown: proposalDetails.cost_breakdown,
      total_capex: proposalDetails.total_capex || 0,
      total_opex: proposalDetails.total_opex || 0,
      total_cost: proposalDetails.total_cost || 0,
      justification: proposalDetails.justification,
      payback_roi: proposalDetails.payback_roi,
      notes_for_approval: proposalDetails.notes_for_approval,
      attachment_count: proposalDetails.attachment_count || 0,
    } : null,
    
    // TAT metrics
    tat_metrics: proposalDetails?.tat_metrics || (item.days_pending !== undefined ? {
      total_elapsed_days: item.days_pending || 0,
      business_days: item.days_pending || 0,
      days_at_current_stage: item.days_pending || 0,
      sla_status: item.sla_status || 'on_track',
      sla_percentage: item.sla_percentage || 0,
      target_days: 0, // Will need to be calculated based on priority
    } : null),
  };
};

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
      
      const data = await response.json();
      
      console.log('useApprovalList - raw API response:', data);
      
      // Handle the new enhanced response format
      if (data.success && data.data && Array.isArray(data.data)) {
        console.log('useApprovalList - first item in data:', data.data[0]);
        
        // Check if items already have the fields we need (proposal_name, amount, etc)
        // If they do, use them directly without conversion
        if (data.data.length > 0 && data.data[0].proposal_name) {
          // Data already has the fields we need, use directly
          const result = {
            items: data.data,
            total: data.data.length,
            page: params.page || 1,
            page_size: params.page_size || 25,
            total_pages: Math.ceil(data.data.length / (params.page_size || 25)),
          };
          console.log('useApprovalList - using data directly:', result);
          return result;
        }
        
        // Otherwise try to convert using the ApprovalListItem mapper
        const convertedApprovals = data.data.map(convertApprovalListItem);
        
        // Return in the expected format
        const result = {
          items: convertedApprovals,
          total: convertedApprovals.length,
          page: params.page || 1,
          page_size: params.page_size || 25,
          total_pages: Math.ceil(convertedApprovals.length / (params.page_size || 25)),
        };
        console.log('useApprovalList - returning converted format:', result);
        return result;
      }
      
      // Fallback for legacy response format - backend sends items directly with proposal_name
      console.log('useApprovalList - returning legacy format:', data);
      return data;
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
      reason,
      comment,
      ...additionalFields
    }: { 
      approvalId: string; 
      action: 'approve' | 'reject' | 'hold' | 'release';
      reason?: string;
      comment?: string;
      [key: string]: any; // Allow additional fields
    }) => {
      // Prepare request body with reason as primary field
      const requestBody: Record<string, any> = {};
      
      // Use reason as the primary field (backend expects this)
      if (reason) {
        requestBody.reason = reason;
      } else if (comment) {
        // Fallback to comment if reason not provided (backward compatibility)
        requestBody.reason = comment;
      }
      
      // Include any additional fields that might be ignored by backend
      Object.keys(additionalFields).forEach(key => {
        if (additionalFields[key] !== undefined) {
          requestBody[key] = additionalFields[key];
        }
      });
      
      const response = await fetchClient(`/finance/capex/approvals/${approvalId}/${action}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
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
    approveItem: (id: string, reason?: string, additionalFields?: Record<string, any>) => 
      approvalAction.mutate({ approvalId: id, action: 'approve', reason, ...additionalFields }),
    rejectItem: (id: string, reason?: string, additionalFields?: Record<string, any>) => 
      approvalAction.mutate({ approvalId: id, action: 'reject', reason, ...additionalFields }),
    holdItem: (id: string, reason?: string, additionalFields?: Record<string, any>) => 
      approvalAction.mutate({ approvalId: id, action: 'hold', reason, ...additionalFields }),
    releaseItem: (id: string, reason?: string, additionalFields?: Record<string, any>) => 
      approvalAction.mutate({ approvalId: id, action: 'release', reason, ...additionalFields }),
    isProcessingAction: approvalAction.isPending,
    
    // Refetch functions
    refetchMetadata: metadata.refetch,
    refetchApprovals: approvals.refetch,
  };
};

// Backward compatibility aliases (deprecated - use standardized names above)
export const useApprovalsMetadata = useApprovalMetadata;
export const useApprovalsList = useApprovalList;