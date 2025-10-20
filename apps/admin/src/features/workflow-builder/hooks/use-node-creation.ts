import { useCallback } from 'react';
import { useReactFlow, type Node, type Edge } from '@xyflow/react';
import { NodeType } from '../model/workflow-schema.types';
import { useWorkflowSchemaStore } from '../model/use-workflow-schema-store';
import { calculateNodePosition, createNodeWithConstraints, recalculateTopLevelLayout } from '../utils/workflow-utils';
import { calculateRequiredGroupWidth, calculateRequiredGroupHeight } from '../nodes/groups/group-node.utils';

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
    const schema = useWorkflowSchemaStore(state => state.schema);
    const getDefaultData = useWorkflowSchemaStore(state => state.getDefaultData);
    const getDisplayInfo = useWorkflowSchemaStore(state => state.getDisplayInfo);
    const getHandlesForNode = useWorkflowSchemaStore(state => state.getHandlesForNode);

    /**
     * Creates a new node and connects it to the source node
     * 
     * @param nodeType - The type of node to create
     */
    const createNode = useCallback(
        (nodeType: NodeType) => {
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
                label: defaultData.label || displayInfo?.label || nodeType,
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
                            let nodesWithNew = [...currentNodes, constrainedNode];

                            // If source node has a parent, resize the parent group to accommodate new depth
                            if (sourceNode.parentId && schema) {
                                nodesWithNew = resizeParentGroup(
                                    sourceNode.parentId,
                                    nodesWithNew,
                                    updatedEdges,
                                    schema
                                );
                            }

                            // Then recalculate entire top-level layout
                            return recalculateTopLevelLayout(nodesWithNew, updatedEdges, schema);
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
                        let nodesWithNew = [...nodes, constrainedNode];

                        // If source node has a parent, resize the parent group to accommodate new depth
                        // Pass edgesWithNew (including the new edge) for accurate dimension calculation
                        if (sourceNode.parentId && schema) {
                            nodesWithNew = resizeParentGroup(
                                sourceNode.parentId,
                                nodesWithNew,
                                edgesWithNew,
                                schema
                            );
                            // Recalculate entire top-level layout after parent resize
                            nodesWithNew = recalculateTopLevelLayout(nodesWithNew, edgesWithNew, schema);
                        }

                        return nodesWithNew;
                    });

                    return edgesWithNew;
                });
            } else {
                // No target handle, just add the node
                setNodes((nodes) => {
                    let nodesWithNew = [...nodes, constrainedNode];

                    // If source node has a parent, resize the parent group to accommodate new depth
                    if (sourceNode.parentId && schema) {
                        const edges = getEdges();
                        nodesWithNew = resizeParentGroup(
                            sourceNode.parentId,
                            nodesWithNew,
                            edges,
                            schema
                        );
                        // Recalculate entire top-level layout after parent resize
                        nodesWithNew = recalculateTopLevelLayout(nodesWithNew, edges, schema);
                    }

                    return nodesWithNew;
                });
            }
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
        ]
    );

    return { createNode };
};

/**
 * Resize a parent group node to accommodate its children's dimensions
 * 
 * @param parentId - The ID of the parent group node
 * @param nodes - Current array of all nodes
 * @param edges - Current array of all edges
 * @param schema - The workflow schema
 * @returns Updated nodes array with resized parent
 */
function resizeParentGroup(
    parentId: string,
    nodes: Node[],
    edges: Edge[],
    schema: any
): Node[] {
    // Calculate new dimensions for the parent group
    const newWidth = calculateRequiredGroupWidth(parentId, nodes, edges, schema);
    const newHeight = calculateRequiredGroupHeight(parentId, nodes, edges, schema);

    // Update parent node's dimensions
    return nodes.map(node => {
        if (node.id === parentId) {
            return {
                ...node,
                style: {
                    ...node.style,
                    width: newWidth,
                    height: newHeight,
                },
            };
        }
        return node;
    });
}

