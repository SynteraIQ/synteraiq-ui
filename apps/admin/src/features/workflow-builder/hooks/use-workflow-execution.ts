import { useCallback, useEffect } from 'react';
import { useReactFlow } from '@xyflow/react';
import { useFetchWorkflowRunningStatus } from '../api/use-fetch-workflow-running-status';
import { NodeExecutionData, EdgeExecutionData } from '../model/workflow-schema.types';
import {
    aggregateChildExecutionStatus,
    aggregateChildExecutionErrors,
    calculateEdgeExecutionStatus,
    isGroupNode,
} from '../utils/execution-status-utils';

/**
 * Hook to manage workflow execution visualization
 *
 * Integrates with useFetchWorkflowRunningStatus to:
 * - Fetch execution status for all workflow steps
 * - Update node data with execution status and errors
 * - Update edge data with execution status based on connected nodes
 * - Automatically refresh during execution
 *
 * @param workflowId - The workflow identifier to fetch execution status for
 * @param enabled - Whether to enable execution visualization (default: false)
 *
 * @example
 * ```tsx
 * function WorkflowBuilder() {
 *   const [executionMode, setExecutionMode] = useState(false);
 *   const [workflowId, setWorkflowId] = useState<string>();
 *
 *   useWorkflowExecution(workflowId, executionMode);
 *
 *   return <ReactFlow ... />;
 * }
 * ```
 */
export function useWorkflowExecution(
    workflowId: string | undefined,
    enabled: boolean = false
) {
    const { setNodes, setEdges } = useReactFlow();

    // Fetch workflow execution status
    const { data: stepStatuses, isLoading, error } = useFetchWorkflowRunningStatus(
        workflowId || '',
        {
            enabled: enabled && !!workflowId,
        }
    );

    /**
     * Updates nodes and edges with execution status data
     * Handles both leaf nodes (direct status) and group nodes (aggregated from children)
     * Updates edges inside setNodes to ensure fresh node data is used
     */
    const updateNodeAndEdgeExecutionStatus = useCallback(() => {
        if (!stepStatuses || stepStatuses.length === 0) return;

        setNodes((nodes) => {
            // First pass: Update leaf nodes with direct status from API
            let updatedNodes = nodes.map((node) => {
                // Find matching step status by node ID
                const stepStatus = stepStatuses.find((s) => s.stepId === node.id);

                if (!stepStatus) {
                    // Clear execution data if no status found and not a group node
                    if (!isGroupNode(node.id, nodes)) {
                        const { executionStatus, executionError, isAggregated, childErrors, ...restData } = node.data as NodeExecutionData;
                        return {
                            ...node,
                            data: restData,
                        };
                    }
                    // For group nodes, keep existing data (will be updated in second pass)
                    return node;
                }

                // Update leaf node with direct execution data
                const executionData: NodeExecutionData = {
                    executionStatus: stepStatus.status,
                    executionError: stepStatus.error,
                    isAggregated: false,
                };

                return {
                    ...node,
                    data: {
                        ...node.data,
                        ...executionData,
                    },
                };
            });

            // Second pass: Update group nodes with aggregated status from children
            updatedNodes = updatedNodes.map((node) => {
                if (!isGroupNode(node.id, updatedNodes)) {
                    return node;
                }

                // Aggregate status from children
                const aggregatedStatus = aggregateChildExecutionStatus(node.id, updatedNodes);
                const aggregatedErrors = aggregateChildExecutionErrors(node.id, updatedNodes);

                if (!aggregatedStatus) {
                    // No children have execution status, clear group status
                    const { executionStatus, executionError, isAggregated, childErrors, ...restData } = node.data as NodeExecutionData;
                    return {
                        ...node,
                        data: restData,
                    };
                }

                // Update group node with aggregated execution data
                const executionData: NodeExecutionData = {
                    executionStatus: aggregatedStatus,
                    executionError: aggregatedErrors,
                    isAggregated: true,
                    childErrors: aggregatedErrors?.childErrors,
                };

                return {
                    ...node,
                    data: {
                        ...node.data,
                        ...executionData,
                    },
                };
            });

            // Third pass: Update edges with fresh node data
            // This ensures edges always use the updated node statuses
            setEdges((currentEdges) =>
                currentEdges.map((edge) => {
                    const sourceNode = updatedNodes.find((n) => n.id === edge.source);
                    const targetNode = updatedNodes.find((n) => n.id === edge.target);

                    if (!sourceNode || !targetNode) {
                        return edge;
                    }

                    // Use centralized edge status calculation
                    // This automatically handles group node aggregated statuses
                    const edgeStatus = calculateEdgeExecutionStatus(sourceNode, targetNode);

                    const executionData: EdgeExecutionData = {
                        executionStatus: edgeStatus,
                    };

                    return {
                        ...edge,
                        data: {
                            ...edge.data,
                            ...executionData,
                        },
                    };
                })
            );

            return updatedNodes;
        });
    }, [stepStatuses, setNodes, setEdges]);

    /**
     * Clear execution status from all nodes and edges
     */
    const clearExecutionStatus = useCallback(() => {
        setNodes((nodes) =>
            nodes.map((node) => {
                const { executionStatus, executionError, isAggregated, childErrors, ...restData } = node.data as NodeExecutionData;
                return {
                    ...node,
                    data: restData,
                };
            })
        );

        setEdges((edges) =>
            edges.map((edge) => {
                const { executionStatus, ...restData } = (edge.data || {}) as EdgeExecutionData;
                return {
                    ...edge,
                    data: restData,
                };
            })
        );
    }, [setNodes, setEdges]);

    // Update execution status when step statuses change
    useEffect(() => {
        if (!enabled || !stepStatuses) {
            // Clear execution status if disabled or no data
            clearExecutionStatus();
            return;
        }

        // Update nodes and edges together (edges use fresh node data)
        updateNodeAndEdgeExecutionStatus();
    }, [enabled, stepStatuses, updateNodeAndEdgeExecutionStatus, clearExecutionStatus]);

    return {
        /** Whether execution status is currently loading */
        isLoading,
        /** Error if execution status fetch failed */
        error,
        /** Current step statuses */
        stepStatuses,
        /** Manually trigger status update */
        updateExecutionStatus: updateNodeAndEdgeExecutionStatus,
        /** Clear all execution status */
        clearExecutionStatus,
    };
}
