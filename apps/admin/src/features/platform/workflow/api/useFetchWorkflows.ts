import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { getAllWorkflowsFromLocalStorage } from '@/src/features/platform/workflow-builder/utils/workflow-local-storage';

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
            // params.append('include_inactive', include_inactive ? 'true' : 'false');

            const response = await fetchClient(`/workflows/list`);

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.message || 'Failed to fetch workflows');
            }

            const result = await response.json();

            if (!result.success) {
                throw new Error(result.message || 'Failed to fetch workflows');
            }

            // TODO: Remove localStorage fallback once backend is fully implemented
            // If backend returns empty workflows, check localStorage for saved workflows
            if (result.data.total === 0 || result.data.workflows.length === 0) {
                console.log('📦 Backend returned no workflows, checking localStorage...');
                const localWorkflows = getAllWorkflowsFromLocalStorage();
                
                if (localWorkflows.length > 0) {
                    console.log(`✅ Found ${localWorkflows.length} workflow(s) in localStorage`);
                    return {
                        workflows: localWorkflows,
                        total: localWorkflows.length,
                        workspace_id: result.data.workspace_id || null,
                    };
                }
            }

            return result.data;
        },
        staleTime: 30000, // 30 seconds
        refetchOnWindowFocus: true,
    });
};
