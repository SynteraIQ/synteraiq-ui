import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { useQuery } from '@tanstack/react-query';
import type { Node, Edge } from '@xyflow/react';

export interface WorkflowTemplate {
    template: {
        nodes: Node[];
        edges: Edge[];
    };
    workflow_id: string;
}

export interface WorkflowResponse {
    success: boolean;
    data: {
        id: string;
        name: string;
        description: string;
        workflow_type: string;
        workflow_flavor: string;
        is_active: boolean;
        react_flow: {
            nodes: Node[];
            edges: Edge[];
        } | null;
        definition: any;
        settings: any;
        created_at: string;
        updated_at: string;
        created_by: string;
        updated_by: string | null;
    };
    message: string;
    timestamp: string;
    meta: {
        workflow_id: string;
        workflow_type: string;
        is_active: boolean;
        total_workflows: number;
        active_workflows: number;
    };
}

/**
 * Fetches the Capex workflow builder definition
 * Returns nodes and edges for the workflow builder
 */
export const useFetchCapexWorkflow = (enabled: boolean = true) => {
    return useQuery<WorkflowTemplate>({
        queryKey: ['capex-workflow-definition'],
        enabled,
        queryFn: async (): Promise<WorkflowTemplate> => {
            const response = await fetchClient('/workflows/builder/?workflow_type=capex_approval', {
                timeout: 20000,
            });

            if (response.status === 404) {
                throw new Error('Capex workflow definition not found');
            }

            if (response.status === 401 || response.status === 403) {
                throw new Error('You do not have permission to view this workflow');
            }

            if (!response.ok) {
                throw new Error('Unable to load workflow definition. Please try again later.');
            }

            const data: WorkflowResponse = await response.json();

            // Handle new response format
            if (data.success && data.data) {
                // Check if react_flow is null
                if (data.data.react_flow === null) {
                    throw new Error('Workflow has not been configured yet');
                }

                return {
                    template: {
                        nodes: data.data.react_flow.nodes || [],
                        edges: data.data.react_flow.edges || [],
                    },
                    workflow_id: data.data.id
                };
            }

            throw new Error('Invalid workflow definition format');
        },
        retry: (failureCount, error) => {
            const errorMessage = (error as Error).message;
            // Don't retry on authentication, not found, or not configured errors
            if (
                errorMessage.includes('not found') ||
                errorMessage.includes('permission') ||
                errorMessage.includes('not been configured')
            ) {
                return false;
            }
            return failureCount < 2;
        },
        retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 5000),
    });
};
