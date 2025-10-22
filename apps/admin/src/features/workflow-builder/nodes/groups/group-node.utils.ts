import { Node, Edge, getNodesBounds } from '@xyflow/react';
import { NodeType, WorkflowSchema } from '../../model/workflow-schema.types';
import { getNodeDimensionsHelper } from '../../utils/workflow-utils';
import { WORKFLOW_DEFAULTS, getGroupLayoutConfig as getGroupLayoutConfigFromConstants, getLayoutDimensions } from '../../model/workflow-constants';

/**
 * Get group node layout configuration from schema with fallback defaults
 * 
 * @param schema - The workflow schema containing layout configuration
 * @returns Object with spacing, padding, and header height values
 */
export function getGroupLayoutConfig(schema: WorkflowSchema | null): {
    spacingX: number;
    spacingY: number;
    paddingX: number;
    paddingY: number;
    headerHeight: number;
} {
    const layoutConfig = getGroupLayoutConfigFromConstants(schema);

    // Ensure all properties are defined with defaults
    return {
        spacingX: layoutConfig.spacingX ?? WORKFLOW_DEFAULTS.group.layout.groupNodeLayout.spacingX,
        spacingY: layoutConfig.spacingY ?? WORKFLOW_DEFAULTS.group.layout.groupNodeLayout.spacingY,
        paddingX: layoutConfig.paddingX ?? WORKFLOW_DEFAULTS.group.layout.groupNodeLayout.paddingX,
        paddingY: layoutConfig.paddingY ?? WORKFLOW_DEFAULTS.group.layout.groupNodeLayout.paddingY,
        headerHeight: layoutConfig.headerHeight ?? WORKFLOW_DEFAULTS.group.layout.groupNodeLayout.headerHeight,
    };
}

/**
 * Get all direct children of a parent node
 * 
 * @param parentId - The ID of the parent node
 * @param allNodes - Array of all nodes in the workflow
 * @returns Array of child nodes where node.parentId === parentId
 * 
 * @example
 * ```typescript
 * const children = getChildNodes('parallel-123', nodes);
 * // Returns all nodes with parentId === 'parallel-123'
 * ```
 */
export function getChildNodes(parentId: string, allNodes: Node[]): Node[] {
    return allNodes.filter(node => node.parentId === parentId);
}

/**
 * Build a matrix of parallel branches within a group node
 * 
 * Each branch represents a parallel execution path starting from a direct child
 * of the group, followed by any sequential descendants (connected via edges).
 * 
 * A "parallel branch start" is a node that:
 * - Has parentId === groupId (is a child of the group)
 * - Has NO incoming edges from other nodes within the same group
 *   (nodes with incoming edges are sequential children, not parallel starts)
 * 
 * Matrix structure:
 * [
 *   [node1, node1_child1, node1_child2],  // First parallel branch
 *   [node2],                               // Second parallel branch
 *   [node3, node3_child1]                  // Third parallel branch
 * ]
 * 
 * @param parentId - The ID of the parent group node
 * @param allNodes - Array of all nodes in the workflow
 * @param allEdges - Array of all edges in the workflow
 * @returns Matrix (2D array) where each row is a parallel branch
 * 
 * @example
 * ```typescript
 * const matrix = buildParallelBranchesMatrix('parallel-1', nodes, edges);
 * // Returns: [[node1, child1], [node2], [node3, child3a, child3b]]
 * 
 * const branchCount = matrix.length; // Number of parallel branches (width)
 * const longestBranch = Math.max(...matrix.map(branch => branch.length)); // Depth (height)
 * ```
 */
export function buildParallelBranchesMatrix(
    parentId: string,
    allNodes: Node[],
    allEdges: Edge[]
): Node[][] {
    // Get all children of the group
    const allChildren = getChildNodes(parentId, allNodes);

    // Build a map for quick node lookup
    const nodeMap = new Map(allNodes.map(node => [node.id, node]));

    // Build edge map: source -> targets (only edges within this group)
    const edgeMap = new Map<string, string[]>();
    // Track nodes that have incoming edges from within the group
    const nodesWithIncomingEdges = new Set<string>();

    for (const edge of allEdges) {
        const sourceNode = nodeMap.get(edge.source);
        const targetNode = nodeMap.get(edge.target);

        // Only consider edges where both nodes are in the same parent group
        if (sourceNode?.parentId === parentId && targetNode?.parentId === parentId) {
            if (!edgeMap.has(edge.source)) {
                edgeMap.set(edge.source, []);
            }
            edgeMap.get(edge.source)!.push(edge.target);

            // Mark target as having an incoming edge from within the group
            nodesWithIncomingEdges.add(edge.target);
        }
    }

    // Parallel branch starts are children WITHOUT incoming edges from within the group
    const parallelBranchStarts = allChildren.filter(
        child => !nodesWithIncomingEdges.has(child.id)
    );

    /**
     * Follow edges from a starting node to build a sequential chain
     */
    function followChain(startNodeId: string, visited: Set<string> = new Set()): Node[] {
        if (visited.has(startNodeId)) {
            return []; // Avoid cycles
        }

        visited.add(startNodeId);
        const node = nodeMap.get(startNodeId);
        if (!node) return [];

        const chain: Node[] = [node];

        // Get targets from this node
        const targets = edgeMap.get(startNodeId) || [];

        // Follow the first target (assuming linear chain; could be extended for branching)
        if (targets.length > 0) {
            const nextChain = followChain(targets[0], visited);
            chain.push(...nextChain);
        }

        return chain;
    }

    // Build matrix: one branch for each parallel branch start
    const matrix: Node[][] = [];

    for (const branchStart of parallelBranchStarts) {
        const branch = followChain(branchStart.id);
        if (branch.length > 0) {
            matrix.push(branch);
        }
    }

    return matrix;
}

/**
 * Recursively calculate the depth (number of levels) below a node
 * 
 * The depth represents how many levels of descendant nodes exist below this node.
 * - A node with no children has depth 1
 * - A node with children has depth = 1 + max(child depths)
 * 
 * This function considers both:
 * 1. Parent-child relationships (via parentId)
 * 2. Edge connections between nodes (for sequential flows within groups)
 * 
 * @param nodeId - The ID of the node to calculate depth for
 * @param allNodes - Array of all nodes in the workflow
 * @param allEdges - Array of all edges (connections) in the workflow
 * @returns The depth of the node (minimum 1)
 * 
 * @example
 * ```typescript
 * // Node with no children
 * calculateNodeDepth('approval-1', nodes, edges); // Returns 1
 * 
 * // Node with one level of children
 * calculateNodeDepth('parallel-1', nodes, edges); // Returns 2
 * 
 * // Node with nested children (children have their own children)
 * calculateNodeDepth('sequential-1', nodes, edges); // Returns 3+
 * ```
 */
export function calculateNodeDepth(
    nodeId: string,
    allNodes: Node[],
    allEdges: Edge[]
): number {
    // Get direct children of this node
    const children = getChildNodes(nodeId, allNodes);

    // If no children, depth is 1 (just this node)
    if (children.length === 0) {
        return 1;
    }

    // For each child, recursively calculate its depth
    const childDepths = children.map(child =>
        calculateNodeDepth(child.id, allNodes, allEdges)
    );

    // This node's depth is 1 + the maximum depth of its children
    const maxChildDepth = Math.max(...childDepths);
    return 1 + maxChildDepth;
}

/**
 * Get dimensions for a node instance
 * 
 * Extracts dimensions from node with priority:
 * 1. node.measured (actual rendered dimensions from ReactFlow)
 * 2. node.style (explicitly set dimensions)
 * 3. node schema layout (node-specific dimensions)
 * 4. global defaults from schema.layout
 * 
 * @param node - The ReactFlow node instance
 * @param schema - The workflow schema containing layout configuration
 * @returns Object with width and height dimensions
 * 
 * @example
 * ```typescript
 * const dims = getNodeDimensions(node, schema);
 * // { width: 300, height: 100 }
 * ```
 */
export function getNodeDimensions(
    node: Node,
    schema: WorkflowSchema
): { width: number; height: number } {
    const defaultNodeSize = schema.layout?.defaultNodeSize ?? { width: WORKFLOW_DEFAULTS.node.layout.width, height: WORKFLOW_DEFAULTS.node.layout.height };
    const defaultGroupSize = schema.layout?.defaultGroupSize ?? { width: WORKFLOW_DEFAULTS.group.layout.width, height: WORKFLOW_DEFAULTS.group.layout.height };

    // Get dimensions from schema for this node type
    const schemaDimensions = getNodeDimensionsHelper(
        node.type as NodeType,
        schema,
        defaultNodeSize,
        defaultGroupSize
    );

    // Priority: measured > style > schema
    const width = node.measured?.width
        || (typeof node.style?.width === 'number' ? node.style.width : undefined)
        || schemaDimensions.width;

    const height = node.measured?.height
        || (typeof node.style?.height === 'number' ? node.style.height : undefined)
        || schemaDimensions.height;

    return { width, height };
}

/**
 * Calculate the required width for a group node to fit all its children
 * 
 * Uses the parallel branches matrix to correctly count only parallel (horizontal) children,
 * not including nested sequential children in the width calculation.
 * 
 * Formula: paddingX + (branch_count * node_width) + ((branch_count - 1) * spacingX) + paddingX
 * 
 * @param parentId - The ID of the parent group node
 * @param allNodes - Array of all nodes in the workflow
 * @param allEdges - Array of all edges in the workflow
 * @param schema - The workflow schema containing layout configuration
 * @returns The required width in pixels
 * 
 * @example
 * ```typescript
 * const width = calculateRequiredGroupWidth('parallel-1', nodes, edges, schema);
 * // If 3 parallel branches: paddingX + (3 * 300) + (2 * spacingX) + paddingX
 * ```
 */
export function calculateRequiredGroupWidth(
    parentId: string,
    allNodes: Node[],
    allEdges: Edge[],
    schema: WorkflowSchema
): number {
    // Get group layout configuration from schema
    const { paddingX, spacingX } = getGroupLayoutConfig(schema);

    // Build parallel branches matrix
    const matrix = buildParallelBranchesMatrix(parentId, allNodes, allEdges);

    // If no branches, return minimum width
    if (matrix.length === 0) {
        return paddingX * 2 + 300; // Padding + minimum content width
    }

    // Calculate width of each parallel branch (use first node in each branch)
    const branchWidths = matrix.map(branch => {
        if (branch.length > 0) {
            const { width } = getNodeDimensions(branch[0], schema);
            return width;
        }
        return 0;
    });

    // Calculate total width of all parallel branches
    const totalBranchWidth = branchWidths.reduce((sum, width) => sum + width, 0);

    // Calculate spacing between branches
    const spacingWidth = (matrix.length - 1) * spacingX;

    // Total width = left padding + branch widths + spacing + right padding
    return paddingX + totalBranchWidth + spacingWidth + paddingX;
}

/**
 * Calculate the required height for a group node to fit all its children and descendants
 * 
 * Uses the parallel branches matrix to find the longest sequential chain,
 * then calculates the vertical space needed for that chain.
 * 
 * This function:
 * 1. Builds the parallel branches matrix
 * 2. Finds the longest branch (most nodes in a sequential chain)
 * 3. Calculates vertical space: sum of all node heights + spacing between them
 * 4. Adds header height, top padding, and bottom padding
 * 
 * Note: Uses schema.layout.defaultVerticalOffset for spacing between sequential nodes
 * within the group, not groupNodeLayout.spacingY
 * 
 * @param parentId - The ID of the parent group node
 * @param allNodes - Array of all nodes in the workflow
 * @param allEdges - Array of all edges in the workflow
 * @param schema - The workflow schema containing layout configuration
 * @returns The required height in pixels
 * 
 * @example
 * ```typescript
 * const height = calculateRequiredGroupHeight('parallel-1', nodes, edges, schema);
 * // If longest branch has 3 nodes and defaultVerticalOffset = 100:
 * // headerHeight + paddingY + (3 * node_height + 2 * 100) + paddingY
 * ```
 */
export function calculateRequiredGroupHeight(
    parentId: string,
    allNodes: Node[],
    allEdges: Edge[],
    schema: WorkflowSchema
): number {
    // Get group layout configuration from schema
    const { paddingY, headerHeight } = getGroupLayoutConfig(schema);

    // Get vertical offset from schema layout (used for sequential node spacing)
    const verticalOffset = schema.layout?.defaultVerticalOffset ?? 100;

    // Build parallel branches matrix
    const matrix = buildParallelBranchesMatrix(parentId, allNodes, allEdges);

    // If no branches, return minimum height
    if (matrix.length === 0) {
        return headerHeight + paddingY + 200 + paddingY;
    }

    // Calculate vertical space for each branch
    const branchHeights = matrix.map(branch => {
        if (branch.length === 0) return 0;

        // Sum heights of all nodes in the branch
        const totalNodeHeight = branch.reduce((sum, node) => {
            const { height } = getNodeDimensions(node, schema);
            return sum + height;
        }, 0);

        // Add spacing between nodes using defaultVerticalOffset (n nodes = n-1 spacings)
        const totalSpacing = (branch.length - 1) * verticalOffset;

        return totalNodeHeight + totalSpacing;
    });

    // Find the maximum vertical space among all branches
    const maxVerticalSpace = Math.max(...branchHeights);

    // Total height = header height + top padding + max branch vertical space + bottom padding
    return headerHeight + paddingY + maxVerticalSpace + paddingY;
}

/**
 * Update a group node's dimensions and center it by adjusting X position
 * 
 * When a group's width changes (due to adding/removing children), this function:
 * 1. Calculates the width delta (new width - current width)
 * 2. Adjusts the X position by -widthDelta/2 to keep it centered
 * 3. Updates both position and style in the node
 * 
 * This ensures that when a parallel group grows or shrinks, it expands/contracts
 * equally on both sides rather than only on the right side.
 * 
 * @param node - The group node to update
 * @param newWidth - The new width for the group
 * @param newHeight - The new height for the group
 * @returns Updated node with new dimensions and centered position
 * 
 * @example
 * ```typescript
 * // Group grows from 400px to 600px
 * const updated = updateGroupDimensionsAndCenter(groupNode, 600, 300);
 * // Group's X position moves left by 100px (half of the 200px growth)
 * // Result: group expands 100px left and 100px right
 * ```
 */
export function updateGroupDimensionsAndCenter(
    node: Node,
    newWidth: number,
    newHeight: number
): Node {
    // Get current width to calculate delta
    const currentWidth = typeof node.style?.width === 'number'
        ? node.style.width
        : (node.measured?.width ?? 300);

    // Calculate width change to center the growth
    const widthDelta = newWidth - currentWidth;

    // Adjust X position to keep group centered (move left by half the growth)
    const newX = node.position.x - (widthDelta / 2);

    return {
        ...node,
        position: {
            ...node.position,
            x: newX,
        },
        style: {
            ...node.style,
            width: newWidth,
            height: newHeight,
        },
    };
}

