import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';

interface Workflow {
    id: string;
    name: string;
    description: string | null;
    workflow_type: string;
    workflow_flavor: string;
    scope: 'account' | 'workspace' | 'playbook';
    workspace_id?: string;
    workspace_name?: string;
    playbook_id?: string;
    playbook_name?: string;
    is_active: boolean;
    version: number;
    created_at: string;
    updated_at: string;
    settings?: Record<string, any>;
}

interface WorkflowsListResponse {
    workflows: Workflow[];
    total: number;
    workspace_id: string | null;
}

interface UseFetchWorkflowsOptions {
    include_inactive?: boolean;
}

export const useFetchWorkflows = (options: UseFetchWorkflowsOptions = {}) => {
    const { include_inactive = false } = options;

    return useQuery<WorkflowsListResponse>({
        queryKey: ['workflows', { include_inactive }],
        queryFn: async () => {
            const params = new URLSearchParams();
            // Always explicitly send the parameter for clearer FastAPI validation
            params.append('include_inactive', include_inactive ? 'true' : 'false');

            const response = await fetchClient(`/workflows/list?${params}`);

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.message || 'Failed to fetch workflows');
            }

            const result = await response.json();

            if (!result.success) {
                throw new Error(result.message || 'Failed to fetch workflows');
            }

            return result.data;
        },
        staleTime: 30000, // 30 seconds
        refetchOnWindowFocus: true,
    });
};
