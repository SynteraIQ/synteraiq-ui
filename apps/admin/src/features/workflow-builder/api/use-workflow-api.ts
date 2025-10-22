import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { Node, Edge } from '@xyflow/react';

// ============================================================================
// TYPES
// ============================================================================

export interface WorkflowData {
    nodes: Node[];
    edges: Edge[];
}

export interface CreateWorkflowRequest {
    nodes: Node[];
    edges: Edge[];
}

export interface CreateWorkflowResponse {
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
// MOCK DATA - Copy from demo/workflow/page.tsx
// ============================================================================

const MOCK_INITIAL_NODES: Node[] = [
    {
        "id": "start-1",
        "type": "start",
        "position": {
            "x": 401.9303784984806,
            "y": 100
        },
        "data": {
            "nodeType": "start",
            "label": "On Proposal Submit"
        },
        "draggable": false,
        "deletable": false,
        "measured": {
            "width": 300,
            "height": 100
        }
    },
    {
        "id": "end-1",
        "type": "end",
        "position": {
            "x": 401.93037849848065,
            "y": 1528
        },
        "data": {
            "nodeType": "end",
            "label": "End"
        },
        "draggable": true,
        "deletable": false,
        "measured": {
            "width": 300,
            "height": 100
        }
    },
    {
        "id": "sequential-1761064942181-kbp9b",
        "type": "sequential",
        "position": {
            "x": 301.93037849848065,
            "y": 300
        },
        "data": {
            "label": "Approval",
        },
        "style": {
            "width": 500,
            "height": 564
        },
        "draggable": false,
        "selectable": false,
        "deletable": true,
        "focusable": false,
        "measured": {
            "width": 500,
            "height": 564
        }
    },
    {
        "id": "autoApproval-1761064951761-ndu0p",
        "type": "autoApproval",
        "position": {
            "x": 100,
            "y": 164
        },
        "data": {
            "nodeType": "autoApproval",
            "label": "Auto Approval",
            "amount": 5000
        },
        "parentId": "sequential-1761064942181-kbp9b",
        "draggable": false,
        "deletable": true,
        "measured": {
            "width": 300,
            "height": 100
        },
        "selected": false
    },
    {
        "id": "approval-1761064953636-098r5",
        "type": "approval",
        "position": {
            "x": 100,
            "y": 364
        },
        "data": {
            "nodeType": "approval",
            "label": "CFO Approval",
        },
        "style": {
            "width": 300,
            "height": 100
        },
        "draggable": false,
        "deletable": true,
        "parentId": "sequential-1761064942181-kbp9b",
        "measured": {
            "width": 300,
            "height": 100
        },
        "selected": false
    },
    {
        "id": "sequential-1761064984379-riuth",
        "type": "sequential",
        "position": {
            "x": 301.93037849848065,
            "y": 964
        },
        "data": {
            "label": "Notification",
        },
        "style": {
            "width": 500,
            "height": 364
        },
        "draggable": false,
        "selectable": false,
        "deletable": true,
        "focusable": false,
        "measured": {
            "width": 500,
            "height": 364
        }
    },
    {
        "id": "emailNotification-1761065004970-y5qoo",
        "type": "emailNotification",
        "position": {
            "x": 100,
            "y": 164
        },
        "data": {
            "nodeType": "emailNotification",
            "label": "Email Notification",
            "message": "Proposal Approved"
        },
        "parentId": "sequential-1761064984379-riuth",
        "draggable": false,
        "deletable": true,
        "measured": {
            "width": 300,
            "height": 100
        },
        "selected": true
    }
];

const MOCK_INITIAL_EDGES: Edge[] = [
    {
        "id": "e-start-1-start-source-sequential-1761064942181-kbp9b",
        "source": "start-1",
        "sourceHandle": "start-source",
        "target": "sequential-1761064942181-kbp9b",
        "targetHandle": "sequential-target",
        "type": "buttonEdge"
    },
    {
        "id": "e-autoApproval-1761064951761-ndu0p-autoApproval-source-approval-1761064953636-098r5",
        "source": "autoApproval-1761064951761-ndu0p",
        "sourceHandle": "autoApproval-source",
        "target": "approval-1761064953636-098r5",
        "targetHandle": "approval-target",
        "type": "buttonEdge"
    },
    {
        "id": "e-sequential-1761064942181-kbp9b-sequential-source-sequential-1761064984379-riuth",
        "source": "sequential-1761064942181-kbp9b",
        "sourceHandle": "sequential-source",
        "target": "sequential-1761064984379-riuth",
        "targetHandle": "sequential-target",
        "type": "buttonEdge"
    },
    {
        "id": "e-sequential-1761064984379-riuth-end-1",
        "source": "sequential-1761064984379-riuth",
        "sourceHandle": "sequential-source",
        "target": "end-1",
        "type": "buttonEdge"
    }
];

// ============================================================================
// QUERY HOOKS
// ============================================================================

/**
 * Fetches workflow data by ID
 * Returns mocked workflow nodes and edges
 */
export const useFetchWorkflow = (params: { workflowId?: string; enabled?: boolean }) => {
    const { workflowId, enabled = true } = params;

    return useQuery<WorkflowData>({
        queryKey: ['workflow', workflowId],
        enabled: enabled && !!workflowId,
        queryFn: async (): Promise<WorkflowData> => {
            // Simulate API call delay
            await new Promise(resolve => setTimeout(resolve, 500));

            // Mock: Return the predefined workflow structure
            console.log(`[MOCK] Fetching workflow with ID: ${workflowId}`);

            return {
                nodes: MOCK_INITIAL_NODES,
                edges: MOCK_INITIAL_EDGES,
            };
        },
    });
};

// ============================================================================
// MUTATION HOOKS
// ============================================================================

/**
 * Creates a new workflow
 * Mocked mutation that simulates workflow creation
 */
export const useMutateCreateWorkflow = () => {
    const queryClient = useQueryClient();

    return useMutation<CreateWorkflowResponse, Error, CreateWorkflowRequest>({
        mutationKey: ['create-workflow'],
        mutationFn: async (data): Promise<CreateWorkflowResponse> => {
            // Simulate API call delay
            await new Promise(resolve => setTimeout(resolve, 800));

            // Mock: Generate a new workflow ID
            const newWorkflowId = `workflow-${Date.now()}`;

            console.log(`[MOCK] Creating workflow with ID: ${newWorkflowId}`, {
                nodeCount: data.nodes.length,
                edgeCount: data.edges.length,
            });

            // Simulate successful creation
            return {
                id: newWorkflowId,
                nodes: data.nodes,
                edges: data.edges,
                created_at: new Date().toISOString(),
            };
        },
        onSuccess: (response) => {
            // Invalidate relevant queries
            queryClient.invalidateQueries({ queryKey: ['workflows'] });
            queryClient.invalidateQueries({ queryKey: ['workflow', response.id] });

            console.log(`✅ Workflow ${response.id} created successfully`);
        },
        onError: (error) => {
            console.error('Failed to create workflow:', error);
        },
    });
};

/**
 * Updates an existing workflow
 * Mocked mutation that simulates workflow update
 */
export const useMutateUpdateWorkflow = (workflowId: string) => {
    const queryClient = useQueryClient();

    return useMutation<UpdateWorkflowResponse, Error, UpdateWorkflowRequest>({
        mutationKey: ['update-workflow', workflowId],
        mutationFn: async (data): Promise<UpdateWorkflowResponse> => {
            // Simulate API call delay
            await new Promise(resolve => setTimeout(resolve, 800));

            console.log(`[MOCK] Updating workflow with ID: ${workflowId}`, {
                nodeCount: data.nodes.length,
                edgeCount: data.edges.length,
            });

            // Simulate successful update
            return {
                id: workflowId,
                nodes: data.nodes,
                edges: data.edges,
                updated_at: new Date().toISOString(),
            };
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

