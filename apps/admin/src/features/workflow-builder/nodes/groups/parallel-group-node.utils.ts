import { Node, Edge } from '@xyflow/react';
import { NodeType, WorkflowSchema } from '../../model/workflow-schema.types';
import {
    getGroupLayoutConfig,
    getChildNodes,
    getNodeDimensions,
    calculateRequiredGroupWidth,
    calculateRequiredGroupHeight,
} from './group-node.utils';
import { generateNodeId } from '../../utils/workflow-utils';
import { applySchemaConstraints } from '../../model/schema-parser';

/**
 * Calculate the position for a new parallel node inside a parent group
 * 
 * Parallel nodes are positioned horizontally at the same Y level.
 * The Y position accounts for the fixed header at the top of the group plus vertical padding.
 * Values are read from schema configuration with fallback defaults.
 * 
 * @param parentNode - The parent group node
 * @param existingChildren - Array of existing child nodes in the group
 * @param schema - The workflow schema containing layout configuration
 * @returns Position {x, y} relative to the parent node (0,0 = parent's top-left)
 * 
 * @example
 * ```typescript
 * // First node in empty group (with schema defaults)
 * calculateParallelNodePosition(parentNode, [], schema);
 * // Returns: { x: paddingX, y: headerHeight + paddingY }
 * 
 * // Second node with one existing child
 * calculateParallelNodePosition(parentNode, [child1], schema);
 * // Returns: { x: previous_x + previous_width + spacingX, y: headerHeight + paddingY }
 * ```
 */
export function calculateParallelNodePosition(
    parentNode: Node,
    existingChildren: Node[],
    schema: WorkflowSchema
): { x: number; y: number } {
    // Get group layout configuration from schema
    const { paddingX, paddingY, spacingX, headerHeight } = getGroupLayoutConfig(schema);

    // Y position accounts for fixed header height + vertical padding
    const yPosition = headerHeight + paddingY;

    // If no children, position at padding offset
    if (existingChildren.length === 0) {
        return {
            x: paddingX,
            y: yPosition,
        };
    }

    // Find the rightmost child by comparing x positions
    const rightmostChild = existingChildren.reduce((rightmost, child) => {
        return child.position.x > rightmost.position.x ? child : rightmost;
    }, existingChildren[0]);

    // Get the rightmost child's width
    const { width: rightmostWidth } = getNodeDimensions(rightmostChild, schema);

    // New node position: rightmost child's x + its width + spacing
    return {
        x: rightmostChild.position.x + rightmostWidth + spacingX,
        y: yPosition, // All parallel nodes at same Y level (below header + padding)
    };
}

/**
 * Add a new parallel node to a group and automatically resize the group
 * 
 * This function orchestrates the entire process of adding a node:
 * 1. Finds the parent group node
 * 2. Gets existing children
 * 3. Calculates position for new node
 * 4. Creates the new node with proper configuration
 * 5. Calculates new group dimensions
 * 6. Updates the parent group size
 * 7. Updates the nodes array
 * 
 * @param parentId - The ID of the parent group node
 * @param nodeType - The type of node to create
 * @param nodes - Current array of all nodes
 * @param edges - Current array of all edges
 * @param schema - The workflow schema
 * @param getDefaultData - Function to get default data for a node type
 * @param getDisplayInfo - Function to get display info for a node type
 * @param setNodes - ReactFlow function to update nodes
 * 
 * @example
 * ```typescript
 * addParallelNodeToGroup(
 *   'parallel-123',
 *   'approval',
 *   nodes,
 *   edges,
 *   schema,
 *   getDefaultData,
 *   getDisplayInfo,
 *   setNodes
 * );
 * ```
 */
export function addParallelNodeToGroup(
    parentId: string,
    nodeType: NodeType,
    nodes: Node[],
    edges: Edge[],
    schema: WorkflowSchema,
    getDefaultData: (nodeType: NodeType) => Record<string, unknown> | undefined,
    getDisplayInfo: (nodeType: NodeType) => { label: string; description: string } | undefined,
    setNodes: (nodes: Node[] | ((nodes: Node[]) => Node[])) => void
): void {
    // 1. Find parent node
    const parentNode = nodes.find(node => node.id === parentId);
    if (!parentNode) {
        console.error('Parent node not found:', parentId);
        return;
    }

    // 2. Get existing children
    const existingChildren = getChildNodes(parentId, nodes);

    // 3. Calculate new node position
    const newPosition = calculateParallelNodePosition(parentNode, existingChildren, schema);

    // 4. Get default data and display info from schema store
    const defaultData = getDefaultData(nodeType) || {};
    const displayInfo = getDisplayInfo(nodeType);

    const data = {
        ...defaultData,
        label: defaultData.label || displayInfo?.label || nodeType,
    };

    // 5. Create new node with parentId
    const nodeId = generateNodeId(nodeType);

    const newNode: Node = {
        id: nodeId,
        type: nodeType,
        position: newPosition,
        data,
        parentId: parentId, // Attach to parent group
    };

    // Apply schema constraints to the new node
    const constrainedNodes = applySchemaConstraints([newNode], schema);
    const constrainedNode = constrainedNodes[0];

    // 6. Add new node to nodes array
    const updatedNodes = [...nodes, constrainedNode];

    // 7. Calculate new group dimensions
    // We need to include the new node in the calculation
    const newWidth = calculateRequiredGroupWidth(parentId, updatedNodes, edges, schema);
    const newHeight = calculateRequiredGroupHeight(parentId, updatedNodes, edges, schema);

    // 8. Update parent node's dimensions
    const updatedNodesWithResize = updatedNodes.map(node => {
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

    // 9. Update nodes in ReactFlow
    setNodes(updatedNodesWithResize);
}

