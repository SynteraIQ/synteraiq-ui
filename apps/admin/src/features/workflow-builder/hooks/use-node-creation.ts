import { useCallback } from 'react';
import { useReactFlow, type Node, type Edge } from '@xyflow/react';
import { NodeType } from '../model/workflow-schema.types';
import { useWorkflowSchemaContext } from '../providers/use-workflow-schema-context';
import { calculateNodePosition, createNodeWithConstraints, recalculateLayout } from '../utils/workflow-utils';

/**
 * Reconnects edges when inserting a node between existing connections
 * 
 * If the source handle already has an outgoing edge, this function:
 * - Removes the old edge
 * - Creates edge from source → new node
 * - Creates edge from new node → previous target
 */
function reconnectEdgesForInsertedNode(
    edges: Edge[],
    sourceNodeId: string,
    sourceHandleId: string,
    newNodeId: string,
    newNodeSourceHandle: string | undefined,
    newNodeTargetHandle: string | undefined
): Edge[] {
    // Find existing edge from source node's handle
    // Handle both explicit handle IDs and edges without handle IDs (default connections)
    const existingEdge = edges.find(
        (e) => e.source === sourceNodeId &&
            (e.sourceHandle === sourceHandleId || !e.sourceHandle)
    );

    if (!existingEdge || !newNodeSourceHandle) {
        return edges;
    }

    const filteredEdges = edges.filter((e) => e.id !== existingEdge.id);

    return [
        ...filteredEdges,
        {
            id: `e-${sourceNodeId}-${sourceHandleId}-${newNodeId}`,
            source: sourceNodeId,
            sourceHandle: sourceHandleId,
            target: newNodeId,
            targetHandle: newNodeTargetHandle,
            type: 'buttonEdge',
        },
        {
            id: `e-${newNodeId}-${existingEdge.target}`,
            source: newNodeId,
            sourceHandle: newNodeSourceHandle,
            target: existingEdge.target,
            targetHandle: existingEdge.targetHandle,
            type: 'buttonEdge',
        },
    ];
}

/**
 * Custom hook for creating and connecting new nodes in the workflow builder
 * 
 * This hook encapsulates the logic for:
 * - Creating new nodes at appropriate positions
 * - Applying schema constraints to new nodes
 * - Automatically connecting new nodes to the source node
 * - Handling parent groups (assigns parentId and resizes parent)
 * 
 * @param sourceNodeId - The ID of the source node from which to create the connection
 * @param handleId - The ID of the handle on the source node
 * @returns Object containing the createNode callback function
 * 
 * @example
 * ```tsx
 * function MyComponent({ sourceNodeId }) {
 *   const { createNode } = useNodeCreation(sourceNodeId, 'output-handle');
 * 
 *   const handleAddNode = () => {
 *     createNode('approval');
 *   };
 * 
 *   return <button onClick={handleAddNode}>Add Approval Node</button>;
 * }
 * ```
 */
export const useNodeCreation = (
    sourceNodeId: string,
    handleId: string
) => {
    const { setNodes, setEdges, getNode, getEdges, getNodes } = useReactFlow();
    const { schema, getDefaultData, getDisplayInfo, getHandlesForNode, setPendingZoomNodeId } = useWorkflowSchemaContext();

    /**
     * Creates a new node and connects it to the source node
     * 
     * @param nodeType - The type of node to create
     * @param initialData - Optional initial data to merge with defaults (for duplication)
     */
    const createNode = useCallback(
        (nodeType: NodeType, initialData?: Record<string, unknown>) => {
            const sourceNode = getNode(sourceNodeId);
            if (!sourceNode) {
                console.error('Source node not found:', sourceNodeId);
                return;
            }

            // Calculate position - new nodes are always placed below with vertical alignment
            const newPosition = calculateNodePosition(sourceNode, nodeType, schema);

            // Get data from store
            const defaultData = getDefaultData(nodeType) || {};
            const displayInfo = getDisplayInfo(nodeType);

            const data = {
                ...defaultData,
                ...(initialData || {}), // Merge with provided initial data (for duplication)
                label: initialData?.label || defaultData.label || displayInfo?.label || nodeType,
                nodeType, // Ensure nodeType is correct
            };

            // Create new node with constraints applied
            let constrainedNode = createNodeWithConstraints(
                nodeType,
                newPosition,
                data,
                schema
            );

            // If source node is inside a parent group, assign the same parentId to the new node
            if (sourceNode.parentId) {
                constrainedNode = {
                    ...constrainedNode,
                    parentId: sourceNode.parentId,
                };
            }

            // Create connection
            const newNodeHandles = getHandlesForNode(nodeType);
            const firstTargetHandle = newNodeHandles.find((h) => h.type === 'target');
            const firstSourceHandle = newNodeHandles.find((h) => h.type === 'source');

            if (firstTargetHandle) {
                // First, update edges
                setEdges((edges) => {
                    const updatedEdges = reconnectEdgesForInsertedNode(
                        edges,
                        sourceNodeId,
                        handleId,
                        constrainedNode.id,
                        firstSourceHandle?.id,
                        firstTargetHandle.id
                    );

                    if (updatedEdges.length !== edges.length) {
                        // Edges were reconnected, add node and adjust positions
                        setNodes((currentNodes) => {
                            // Add the new node first
                            const nodesWithNew = [...currentNodes, constrainedNode];

                            // Recalculate comprehensive layout (handles ancestor groups + top-level positioning)
                            return recalculateLayout(nodesWithNew, updatedEdges, schema, constrainedNode.id);
                        });
                        return updatedEdges;
                    }

                    // No reconnection needed, just add node normally
                    // Create the new edge first so it's available for dimension calculations
                    const newEdge = {
                        id: `e-${sourceNodeId}-${handleId}-${constrainedNode.id}`,
                        source: sourceNodeId,
                        sourceHandle: handleId,
                        target: constrainedNode.id,
                        targetHandle: firstTargetHandle.id,
                        type: 'buttonEdge',
                    };

                    const edgesWithNew = [...edges, newEdge];

                    setNodes((nodes) => {
                        const nodesWithNew = [...nodes, constrainedNode];

                        // Recalculate comprehensive layout (handles ancestor groups + top-level positioning)
                        return recalculateLayout(nodesWithNew, edgesWithNew, schema, constrainedNode.id);
                    });

                    return edgesWithNew;
                });
            } else {
                // No target handle, just add the node
                setNodes((nodes) => {
                    const nodesWithNew = [...nodes, constrainedNode];
                    const edges = getEdges();

                    // Recalculate comprehensive layout (handles ancestor groups + top-level positioning)
                    return recalculateLayout(nodesWithNew, edges, schema, constrainedNode.id);
                });
            }

            // Request zoom to the newly created node (reactive zoom in WorkflowBuilder will handle it)
            console.log(`[useNodeCreation] Setting pending zoom node: ${constrainedNode.id}`);
            setPendingZoomNodeId(constrainedNode.id);
        },
        [
            sourceNodeId,
            handleId,
            getNode,
            getNodes,
            getEdges,
            setNodes,
            setEdges,
            schema,
            getDefaultData,
            getDisplayInfo,
            getHandlesForNode,
            setPendingZoomNodeId,
        ]
    );

    return { createNode };
};

