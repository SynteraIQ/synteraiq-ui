import { useCallback, useEffect } from 'react';
import { useReactFlow } from '@xyflow/react';
import { WorkflowStepStatus } from '../ui/WorkflowBuilder/WorkflowBuilder';
import { NodeExecutionData, EdgeExecutionData } from '../model/workflow-schema.types';
import {
    aggregateChildExecutionStatus,
    aggregateChildExecutionErrors,
    calculateEdgeExecutionStatus,
    isGroupNode,
} from '../utils/execution-status-utils';
import { useWorkflowSchemaContext } from '../providers/use-workflow-schema-context';

/**
 * Hook to manage workflow execution visualization
 *
 * Receives execution status data and updates nodes and edges with:
 * - Execution status and errors for each node
 * - Execution status for edges based on connected nodes
 * - Aggregated status for group nodes
 *
 * @param executionStatusData - Array of workflow step statuses to visualize
 * @param enabled - Whether to enable execution visualization (default: false)
 *
 * @example
 * ```tsx
 * function WorkflowBuilder() {
 *   const [executionMode, setExecutionMode] = useState(false);
 *   const { data: executionStatusData } = useFetchWorkflowRunningStatus(workflowId);
 *
 *   useWorkflowExecution(executionStatusData, executionMode);
 *
 *   return <ReactFlow ... />;
 * }
 * ```
 */
export function useWorkflowExecution(
    executionStatusData: WorkflowStepStatus[] | undefined,
    enabled: boolean = false
) {
    const { setNodes, setEdges } = useReactFlow();
    const { schema } = useWorkflowSchemaContext();

    /**
     * Updates nodes and edges with execution status data
     * Handles both leaf nodes (direct status) and group nodes (aggregated from children)
     * Updates edges inside setNodes to ensure fresh node data is used
     */
    const updateNodeAndEdgeExecutionStatus = useCallback(() => {
        if (!executionStatusData || executionStatusData.length === 0) return;

        setNodes((nodes) => {
            // First pass: Update leaf nodes with direct status from API
            let updatedNodes = nodes.map((node) => {
                // Find matching step status by node ID
                const stepStatus = executionStatusData.find((s) => s.stepId === node.id);

                if (!stepStatus) {
                    // Clear execution data if no status found and not a group node
                    if (!isGroupNode(node.id, nodes)) {
                        const {
                            executionStatus,
                            executionLabel,
                            executionVariant,
                            executionContent,
                            executionTooltip,
                            executionError,
                            executionData,
                            isAggregated,
                            childErrors,
                            ...restData
                        } = node.data as NodeExecutionData;
                        return {
                            ...node,
                            data: restData,
                        };
                    }
                    // For group nodes, keep existing data (will be updated in second pass)
                    return node;
                }

                // Get node schema and status mapping
                const nodeSchema = schema?.nodeSchemas[node.data.nodeType as string];
                const statusMapping = nodeSchema?.executionStatusMapping?.[stepStatus.status];

                // Update leaf node with direct execution data
                const executionData: NodeExecutionData = {
                    executionStatus: stepStatus.status,
                    executionLabel: statusMapping?.label, // Custom label if mapped
                    executionVariant: statusMapping?.variant, // Custom variant if mapped
                    executionTooltip: statusMapping?.tooltip ? { variant: 'info', message: statusMapping.tooltip } : undefined, // Convert string to object
                    executionData: stepStatus.data,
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
                    const {
                        executionStatus,
                        executionLabel,
                        executionVariant,
                        executionContent,
                        executionTooltip,
                        executionError,
                        executionData,
                        isAggregated,
                        childErrors,
                        ...restData
                    } = node.data as NodeExecutionData;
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
    }, [executionStatusData, setNodes, setEdges, schema]);

    /**
     * Clear execution status from all nodes and edges
     */
    const clearExecutionStatus = useCallback(() => {
        setNodes((nodes) =>
            nodes.map((node) => {
                const {
                    executionStatus,
                    executionLabel,
                    executionVariant,
                    executionContent,
                    executionTooltip,
                    executionError,
                    executionData,
                    isAggregated,
                    childErrors,
                    ...restData
                } = node.data as NodeExecutionData;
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

    // Update execution status when execution status data changes
    useEffect(() => {
        if (!enabled || !executionStatusData) {
            // Clear execution status if disabled or no data
            clearExecutionStatus();
            return;
        }

        // Update nodes and edges together (edges use fresh node data)
        updateNodeAndEdgeExecutionStatus();
    }, [enabled, executionStatusData, updateNodeAndEdgeExecutionStatus, clearExecutionStatus]);

    return {
        /** Current step statuses */
        executionStatusData,
        /** Manually trigger status update */
        updateExecutionStatus: updateNodeAndEdgeExecutionStatus,
        /** Clear all execution status */
        clearExecutionStatus,
    };
}
