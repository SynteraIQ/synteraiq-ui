import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { Node, Edge } from '@xyflow/react';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { saveWorkflowToLocalStorage, getWorkflowFromLocalStorage } from '../utils/workflow-local-storage';

// ============================================================================
// TYPES
// ============================================================================

export interface WorkflowData {
    nodes: Node[];
    edges: Edge[];
}

export interface SubmitWorkflowRequest {
    name: string;
    description: string;
    workflow_type: string;
    react_flow: {
        nodes: Node[];
        edges: Edge[];
    };
}

export interface SubmitWorkflowResponse {
    id: string;
    nodes: Node[];
    edges: Edge[];
    created_at: string;
}

export interface UpdateWorkflowRequest {
    nodes: Node[];
    edges: Edge[];
}

export interface UpdateWorkflowResponse {
    id: string;
    nodes: Node[];
    edges: Edge[];
    updated_at: string;
}

// ============================================================================
// QUERY HOOKS
// ============================================================================

/**
 * Fetches workflow data by ID
 */
export const useFetchWorkflow = (params: { workflowId?: string; enabled?: boolean }) => {
    const { workflowId, enabled = true } = params;

    return useQuery<WorkflowData>({
        queryKey: ['workflow', workflowId],
        enabled: enabled && !!workflowId,
        queryFn: async (): Promise<WorkflowData> => {
            try {
                const response = await fetchClient(`/workflows/${workflowId}?include_ui=true`, {
                    timeout: 20000,
                });

                if (response.status === 404) {
                    throw new Error('Workflow definition not found');
                }

                if (response.status === 401 || response.status === 403) {
                    throw new Error('You do not have permission to view this workflow');
                }

                if (!response.ok) {
                    throw new Error('Unable to load workflow definition. Please try again later.');
                }

                const data = await response.json();

                // Handle successful response: { success: true, data: { nodes, edges } }
                if (data.success && data.data) {
                    return {
                        nodes: data.data.nodes || [],
                        edges: data.data.edges || [],
                    };
                }

                // Fallback for direct response structure
                if (data.nodes && data.edges) {
                    return {
                        nodes: data.nodes,
                        edges: data.edges,
                    };
                }

                throw new Error('Invalid workflow definition format');
            } catch (error) {
                const errorMessage = (error as Error).message;
                
                // Don't check localStorage for permission errors
                if (errorMessage.includes('permission')) {
                    throw error;
                }

                // TODO: Remove localStorage fallback once backend is fully implemented
                // For 404 or network errors, try to load from localStorage
                if (workflowId) {
                    console.warn('⚠️ Backend unavailable, checking localStorage for workflow:', workflowId);
                    const localWorkflow = getWorkflowFromLocalStorage(workflowId);
                    
                    if (localWorkflow) {
                        console.log('✅ Found workflow in localStorage');
                        return {
                            nodes: localWorkflow.nodes,
                            edges: localWorkflow.edges,
                        };
                    }
                }

                // If not found in localStorage, re-throw the original error
                throw error;
            }
        },
        retry: (failureCount, error) => {
            const errorMessage = (error as Error).message;
            // Don't retry on authentication or not found errors
            if (
                errorMessage.includes('not found') ||
                errorMessage.includes('permission')
            ) {
                return false;
            }
            return failureCount < 2;
        },
        retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 5000),
    });
};

// ============================================================================
// MUTATION HOOKS
// ============================================================================

/**
 * Submits a workflow (creates or updates)
 */
export const useMutateSubmitWorkflow = () => {
    const queryClient = useQueryClient();

    return useMutation<SubmitWorkflowResponse, Error, SubmitWorkflowRequest>({
        mutationKey: ['submit-workflow'],
        mutationFn: async (data): Promise<SubmitWorkflowResponse> => {
            console.log('🚀 Submitting workflow to backend:', {
                name: data.name,
                workflow_type: data.workflow_type,
                node_count: data.react_flow.nodes.length,
                edge_count: data.react_flow.edges.length
            });

            try {
                const response = await fetchClient('/workflows/from-builder', {
                    method: 'POST',
                    body: JSON.stringify({
                        name: data.name,
                        description: data.description,
                        workflow_type: data.workflow_type,
                        react_flow_data: {
                            nodes: data.react_flow.nodes,
                            edges: data.react_flow.edges,
                        },
                    }),
                });

                console.log('📡 Backend response status:', response.status, response.statusText);

                if (!response.ok) {
                    let errorMessage = 'Failed to submit workflow';
                    try {
                        const errorData = await response.json();
                        console.error('❌ Backend error response:', errorData);

                        if (typeof errorData.message === 'string') {
                            errorMessage = errorData.message;
                        } else if (errorData.errors && Array.isArray(errorData.errors)) {
                            errorMessage = errorData.errors.join(', ');
                        } else if (errorData.detail) {
                            errorMessage = errorData.detail;
                        }
                    } catch (e) {
                        console.error('Failed to parse error response:', e);
                    }
                    throw new Error(errorMessage);
                }

                const result = await response.json();
                console.log('✅ Backend response data:', result);

                // Handle response structure: { success: true, data: { success: false, errors: [...] } }
                if (result.success && result.data) {
                    // Check if workflow transformation succeeded
                    if (result.data.success === false && result.data.errors) {
                        // Extract validation errors and format them
                        const errorMessages = result.data.errors.join('\n');
                        const failedStage = result.data.failed_stage || 'unknown';
                        throw new Error(`Workflow validation failed at ${failedStage} stage:\n${errorMessages}`);
                    }

                    // Success case: return workflow data
                    return {
                        id: result.data.id,
                        nodes: result.data.nodes,
                        edges: result.data.edges,
                        created_at: result.data.created_at,
                    };
                }

                // Fallback for direct response structure
                return result;
            } catch (error) {
                // TODO: Remove localStorage fallback once backend is fully implemented
                console.warn('⚠️ Backend unavailable, saving workflow to localStorage');
                
                const savedWorkflow = saveWorkflowToLocalStorage({
                    name: data.name,
                    description: data.description,
                    workflow_type: data.workflow_type,
                    nodes: data.react_flow.nodes,
                    edges: data.react_flow.edges,
                });

                return {
                    id: savedWorkflow.id,
                    nodes: savedWorkflow.nodes,
                    edges: savedWorkflow.edges,
                    created_at: savedWorkflow.created_at,
                };
            }
        },
        onSuccess: (response) => {
            // Invalidate relevant queries
            queryClient.invalidateQueries({ queryKey: ['workflows'] });
            queryClient.invalidateQueries({ queryKey: ['workflow', response.id] });

            console.log(`✅ Workflow ${response.id} submitted successfully`);
        },
        onError: (error) => {
            console.error('Failed to submit workflow:', error);
        },
    });
};

/**
 * Updates an existing workflow
 */
export const useMutateUpdateWorkflow = (workflowId: string) => {
    const queryClient = useQueryClient();

    return useMutation<UpdateWorkflowResponse, Error, UpdateWorkflowRequest>({
        mutationKey: ['update-workflow', workflowId],
        mutationFn: async (data): Promise<UpdateWorkflowResponse> => {
            try {
                const response = await fetchClient(`/workflows/${workflowId}`, {
                    method: 'PUT',
                    body: JSON.stringify({
                        react_flow_data: {
                            nodes: data.nodes,
                            edges: data.edges,
                        },
                    }),
                });

                if (!response.ok) {
                    const errorData = await response.json();
                    const errorMessage = typeof errorData.message === 'string'
                        ? errorData.message
                        : 'Failed to update workflow';
                    throw new Error(errorMessage);
                }

                const result = await response.json();

                // Handle response structure: { success: true, data: { success: false, errors: [...] } }
                if (result.success && result.data) {
                    // Check if workflow transformation succeeded
                    if (result.data.success === false && result.data.errors) {
                        // Extract validation errors and format them
                        const errorMessages = result.data.errors.join('\n');
                        const failedStage = result.data.failed_stage || 'unknown';
                        throw new Error(`Workflow validation failed at ${failedStage} stage:\n${errorMessages}`);
                    }

                    // Success case: return workflow data
                    return {
                        id: result.data.id,
                        nodes: result.data.nodes,
                        edges: result.data.edges,
                        updated_at: result.data.updated_at,
                    };
                }

                // Fallback for direct response structure
                return result;
            } catch (error) {
                // TODO: Remove localStorage fallback once backend is fully implemented
                console.warn('⚠️ Backend unavailable, updating workflow in localStorage');
                
                const savedWorkflow = saveWorkflowToLocalStorage({
                    name: 'Updated Workflow',
                    description: '',
                    workflow_type: 'unknown',
                    nodes: data.nodes,
                    edges: data.edges,
                }, workflowId);

                return {
                    id: savedWorkflow.id,
                    nodes: savedWorkflow.nodes,
                    edges: savedWorkflow.edges,
                    updated_at: savedWorkflow.updated_at,
                };
            }
        },
        onSuccess: (response) => {
            // Invalidate relevant queries
            queryClient.invalidateQueries({ queryKey: ['workflows'] });
            queryClient.invalidateQueries({ queryKey: ['workflow', workflowId] });

            console.log(`✅ Workflow ${response.id} updated successfully`);
        },
        onError: (error) => {
            console.error('Failed to update workflow:', error);
        },
    });
};

/**
 * Saves a workflow as draft (create)
 */
export const useMutateSaveDraft = () => {
    const queryClient = useQueryClient();

    return useMutation<SubmitWorkflowResponse, Error, SubmitWorkflowRequest>({
        mutationKey: ['save-draft-workflow'],
        mutationFn: async (data): Promise<SubmitWorkflowResponse> => {
            console.log('💾 Saving workflow draft to backend:', {
                name: data.name,
                workflow_type: data.workflow_type,
                node_count: data.react_flow.nodes.length,
                edge_count: data.react_flow.edges.length
            });

            try {
                const response = await fetchClient('/workflows/draft', {
                    method: 'POST',
                    body: JSON.stringify({
                        name: data.name,
                        description: data.description,
                        workflow_type: data.workflow_type,
                        react_flow_data: {
                            nodes: data.react_flow.nodes,
                            edges: data.react_flow.edges,
                        },
                    }),
                });

                console.log('📡 Draft save response status:', response.status, response.statusText);

                if (!response.ok) {
                    let errorMessage = 'Failed to save draft';
                    try {
                        const errorData = await response.json();
                        console.error('❌ Backend error response:', errorData);

                        if (typeof errorData.message === 'string') {
                            errorMessage = errorData.message;
                        } else if (errorData.errors && Array.isArray(errorData.errors)) {
                            errorMessage = errorData.errors.join(', ');
                        } else if (errorData.detail) {
                            errorMessage = errorData.detail;
                        }
                    } catch (e) {
                        console.error('Failed to parse error response:', e);
                    }
                    throw new Error(errorMessage);
                }

                const result = await response.json();
                console.log('✅ Draft saved to backend:', result);

                return {
                    id: result.data.id,
                    nodes: result.data.nodes || data.react_flow.nodes,
                    edges: result.data.edges || data.react_flow.edges,
                    created_at: result.data.created_at,
                };
            } catch (error) {
                // TODO: Remove localStorage fallback once backend is fully implemented
                console.warn('⚠️ Backend unavailable, saving draft to localStorage');
                
                const savedWorkflow = saveWorkflowToLocalStorage({
                    name: data.name,
                    description: data.description,
                    workflow_type: data.workflow_type,
                    nodes: data.react_flow.nodes,
                    edges: data.react_flow.edges,
                });

                return {
                    id: savedWorkflow.id,
                    nodes: savedWorkflow.nodes,
                    edges: savedWorkflow.edges,
                    created_at: savedWorkflow.created_at,
                };
            }
        },
        onSuccess: (response) => {
            queryClient.invalidateQueries({ queryKey: ['workflows'] });
            queryClient.invalidateQueries({ queryKey: ['workflow', response.id] });
            console.log(`✅ Draft ${response.id} saved successfully`);
        },
        onError: (error) => {
            console.error('Failed to save draft:', error);
        },
    });
};

/**
 * Updates an existing draft workflow
 */
export const useMutateUpdateDraft = (workflowId: string) => {
    const queryClient = useQueryClient();

    return useMutation<UpdateWorkflowResponse, Error, UpdateWorkflowRequest>({
        mutationKey: ['update-draft-workflow', workflowId],
        mutationFn: async (data): Promise<UpdateWorkflowResponse> => {
            console.log('💾 Updating workflow draft:', workflowId);

            try {
                const response = await fetchClient(`/workflows/draft/${workflowId}`, {
                    method: 'PUT',
                    body: JSON.stringify({
                        react_flow_data: {
                            nodes: data.nodes,
                            edges: data.edges,
                        },
                    }),
                });

                if (!response.ok) {
                    let errorMessage = 'Failed to update draft';
                    try {
                        const errorData = await response.json();
                        console.error('❌ Backend error response:', errorData);

                        if (typeof errorData.message === 'string') {
                            errorMessage = errorData.message;
                        } else if (errorData.errors && Array.isArray(errorData.errors)) {
                            errorMessage = errorData.errors.join(', ');
                        } else if (errorData.detail) {
                            errorMessage = errorData.detail;
                        }
                    } catch (e) {
                        console.error('Failed to parse error response:', e);
                    }
                    throw new Error(errorMessage);
                }

                const result = await response.json();
                console.log('✅ Draft updated:', result);

                return {
                    id: result.data.id,
                    nodes: result.data.nodes || data.nodes,
                    edges: result.data.edges || data.edges,
                    updated_at: result.data.updated_at,
                };
            } catch (error) {
                // TODO: Remove localStorage fallback once backend is fully implemented
                console.warn('⚠️ Backend unavailable, updating draft in localStorage');
                
                const savedWorkflow = saveWorkflowToLocalStorage({
                    name: 'Draft Workflow',
                    description: '',
                    workflow_type: 'unknown',
                    nodes: data.nodes,
                    edges: data.edges,
                }, workflowId);

                return {
                    id: savedWorkflow.id,
                    nodes: savedWorkflow.nodes,
                    edges: savedWorkflow.edges,
                    updated_at: savedWorkflow.updated_at,
                };
            }
        },
        onSuccess: (response) => {
            queryClient.invalidateQueries({ queryKey: ['workflows'] });
            queryClient.invalidateQueries({ queryKey: ['workflow', workflowId] });
            console.log(`✅ Draft ${response.id} updated successfully`);
        },
        onError: (error) => {
            console.error('Failed to update draft:', error);
        },
    });
};

