import { useCallback } from 'react';
import { useReactFlow, type Edge } from '@xyflow/react';
import { useWorkflowSchemaStore } from '../model/use-workflow-schema-store';
import { recalculateLayout } from '../utils/workflow-utils';
import { calculateRequiredGroupWidth, calculateRequiredGroupHeight } from '../nodes/groups/group-node.utils';
import { NodeType } from '../model/workflow-schema.types';
import { getConstraintValue } from '../model/workflow-constants';

/**
 * Reconnects edges when deleting a node between existing connections
 * 
 * If a node is deleted that has both incoming and outgoing edges, this function:
 * - Removes all edges connected to the deleted node
 * - Creates edge from source → target (bypassing the deleted node)
 * - Handles cases where there are no incoming/outgoing edges
 * 
 * This is the inverse of reconnectEdgesForInsertedNode:
 * - Insertion: A → B becomes A → NewNode → B
 * - Deletion: A → DeletedNode → B becomes A → B
 * 
 * @param edges - Current array of edges
 * @param deletedNodeId - ID of the node being deleted
 * @returns Updated edges array with reconnected edges
 */
function reconnectEdgesForDeletedNode(
    edges: Edge[],
    deletedNodeId: string
): Edge[] {
    // Find all edges connected to the deleted node
    const incomingEdges = edges.filter((e) => e.target === deletedNodeId);
    const outgoingEdges = edges.filter((e) => e.source === deletedNodeId);

    console.log(`🗑️ Deleting node ${deletedNodeId}`, {
        incomingEdges: incomingEdges.length,
        outgoingEdges: outgoingEdges.length
    });

    // Remove all edges connected to the deleted node
    let filteredEdges = edges.filter(
        (e) => e.source !== deletedNodeId && e.target !== deletedNodeId
    );

    // If there are both incoming and outgoing edges, reconnect them
    // Handle multiple connections by creating all necessary reconnections
    if (incomingEdges.length > 0 && outgoingEdges.length > 0) {
        console.log('🔄 Reconnecting edges after node deletion');

        // Create new edges for each combination of incoming and outgoing
        // This handles cases where a node has multiple inputs or outputs
        incomingEdges.forEach((incomingEdge) => {
            outgoingEdges.forEach((outgoingEdge) => {
                const newEdge: Edge = {
                    id: `e-${incomingEdge.source}-${outgoingEdge.target}`,
                    source: incomingEdge.source,
                    sourceHandle: incomingEdge.sourceHandle,
                    target: outgoingEdge.target,
                    targetHandle: outgoingEdge.targetHandle,
                    type: 'buttonEdge',
                };

                console.log('✅ Created reconnection edge:', {
                    from: incomingEdge.source,
                    to: outgoingEdge.target
                });

                filteredEdges.push(newEdge);
            });
        });
    } else {
        console.log('ℹ️ No reconnection needed (missing incoming or outgoing edges)');
    }

    return filteredEdges;
}

/**
 * Custom hook for deleting nodes in the workflow builder with automatic edge remapping
 * 
 * This hook encapsulates the logic for:
 * - Validating node deletion (checking schema constraints)
 * - Automatically reconnecting edges when a node is removed
 * - Handling parent groups (resizes parent if needed)
 * - Recalculating layout after deletion
 * 
 * @returns Object containing the deleteNode callback function
 * 
 * @example
 * ```tsx
 * function MyComponent({ nodeId }) {
 *   const { deleteNode } = useNodeDeletion();
 * 
 *   const handleDelete = () => {
 *     deleteNode(nodeId);
 *   };
 * 
 *   return <button onClick={handleDelete}>Delete Node</button>;
 * }
 * ```
 */
export const useNodeDeletion = () => {
    const { setNodes, setEdges, getNode, getEdges, getNodes } = useReactFlow();
    const schema = useWorkflowSchemaStore(state => state.schema);
    const getNodeSchema = useWorkflowSchemaStore(state => state.getNodeSchema);

    /**
     * Deletes a node and reconnects edges to maintain workflow continuity
     * 
     * Handles cascade deletion for group nodes (parallel/sequential):
     * - If the node has children, delete all children first (recursively)
     * - Then delete the node itself with edge remapping
     * 
     * @param nodeId - The ID of the node to delete
     */
    const deleteNode = useCallback(
        (nodeId: string) => {
            const node = getNode(nodeId);
            if (!node) {
                console.error('Node not found:', nodeId);
                return;
            }

            // Check if node can be deleted
            const nodeSchema = getNodeSchema(node.type as NodeType);
            if (getConstraintValue('deletable', nodeSchema, schema) === false) {
                console.warn('Node cannot be deleted:', nodeId);
                return;
            }

            console.log(`🗑️ Starting deletion of node ${nodeId}`);

            // CASCADE DELETION: Check if this node has children (is a parent group)
            const currentNodes = getNodes();
            const children = currentNodes.filter(n => n.parentId === nodeId);

            if (children.length > 0) {
                console.log(`🗑️ Node ${nodeId} has ${children.length} children, deleting them first (cascade)`);

                // Recursively delete all children first
                // This handles nested groups properly
                children.forEach(child => {
                    console.log(`  🗑️ Cascade deleting child: ${child.id}`);
                    deleteNode(child.id);
                });

                console.log(`✅ All children of ${nodeId} deleted, now deleting parent`);
            }

            const currentEdges = getEdges();
            const parentId = node.parentId;

            // First, update edges with reconnection logic
            setEdges((edges) => {
                const updatedEdges = reconnectEdgesForDeletedNode(edges, nodeId);

                // Then, update nodes by removing the deleted node
                setNodes((currentNodes) => {
                    // Remove the deleted node
                    const nodesWithoutDeleted = currentNodes.filter(n => n.id !== nodeId);

                    // If the node was inside a parent group, we need to explicitly resize the parent
                    // and then recalculate layout for repositioning (matching addParallelNodeToGroup pattern)
                    if (parentId) {
                        console.log(`📦 Node was inside parent ${parentId}, resizing parent group`);

                        // Calculate new parent dimensions after child deletion
                        const newWidth = calculateRequiredGroupWidth(parentId, nodesWithoutDeleted, updatedEdges, schema!);
                        const newHeight = calculateRequiredGroupHeight(parentId, nodesWithoutDeleted, updatedEdges, schema!);

                        console.log(`📏 New parent dimensions: ${newWidth}x${newHeight}`);

                        // Update parent dimensions explicitly
                        const nodesWithResizedParent = nodesWithoutDeleted.map(n => {
                            if (n.id === parentId) {
                                return {
                                    ...n,
                                    style: {
                                        ...n.style,
                                        width: newWidth,
                                        height: newHeight,
                                    }
                                };
                            }
                            return n;
                        });

                        // Then recalculate full layout for repositioning children and downstream nodes
                        return recalculateLayout(
                            nodesWithResizedParent,
                            updatedEdges,
                            schema
                        );
                    }

                    // If there are upstream nodes that need repositioning, find the source node
                    // from the incoming edges and trigger layout recalculation from there
                    const incomingEdge = currentEdges.find((e) => e.target === nodeId);
                    if (incomingEdge) {
                        console.log(`🔄 Recalculating layout from source node ${incomingEdge.source}`);
                        return recalculateLayout(
                            nodesWithoutDeleted,
                            updatedEdges,
                            schema,
                            incomingEdge.source
                        );
                    }

                    // No special layout recalculation needed
                    console.log('✅ Node deleted without layout recalculation');
                    return nodesWithoutDeleted;
                });

                return updatedEdges;
            });

            console.log(`✅ Successfully deleted node ${nodeId}`);
        },
        [
            getNode,
            getNodes,
            getEdges,
            setNodes,
            setEdges,
            schema,
            getNodeSchema,
        ]
    );

    return { deleteNode };
};

