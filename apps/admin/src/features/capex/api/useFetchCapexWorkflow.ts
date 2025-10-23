import { fetchClient } from '@/src/utils/api-client';
import { useQuery } from '@tanstack/react-query';
import type { Node, Edge } from '@xyflow/react';

export interface WorkflowData {
    nodes: Node[];
    edges: Edge[];
}

/**
 * Fetches the Capex workflow builder definition
 * Returns nodes and edges for the workflow builder
 */
export const useFetchCapexWorkflow = (enabled: boolean = true) => {
    return useQuery<WorkflowData>({
        queryKey: ['capex-workflow-definition'],
        enabled,
        queryFn: async (): Promise<WorkflowData> => {
            const response = await fetchClient('/workflows/builder/?workflow_type=capex_workflow', {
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

            const data = await response.json();

            // Handle successful response
            if (data.success && data.data) {
                return {
                    nodes: data.data.nodes || [],
                    edges: data.data.edges || [],
                };
            }

            // If response structure is different, try direct access
            if (data.nodes && data.edges) {
                return {
                    nodes: data.nodes,
                    edges: data.edges,
                };
            }

            throw new Error('Invalid workflow definition format');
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
