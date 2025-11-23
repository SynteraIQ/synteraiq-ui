import { Node, Edge, getNodesBounds } from '@xyflow/react';
import { NodeType, WorkflowSchema } from '../../model/workflow-schema.types';
import { getNodeDimensionsHelper } from '../../utils/workflow-utils';
import { WORKFLOW_DEFAULTS, getGroupLayoutConfig as getGroupLayoutConfigFromConstants, getLayoutDimensions } from '../../model/workflow-constants';
import { LayoutDirection } from '../../hooks/use-auto-layout';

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
 * const children = getChildNodes('group-123', nodes);
 * // Returns all nodes with parentId === 'group-123'
 * ```
 */
export function getChildNodes(parentId: string, allNodes: Node[]): Node[] {
    return allNodes.filter(node => node.parentId === parentId);
}

/**
 * Get sequential children within a group node
 * 
 * Returns an array of child nodes that belong to the group, ordered sequentially
 * by their position. This is for sequential-only groups (no parallel execution).
 * 
 * @param parentId - The ID of the parent group node
 * @param allNodes - Array of all nodes in the workflow
 * @param allEdges - Array of all edges in the workflow
 * @returns Array of child nodes in sequential order
 * 
 * @example
 * ```typescript
 * const children = getSequentialChildren('group-1', nodes, edges);
 * // Returns: [node1, node2, node3] - in sequential order
 * ```
 */
export function getSequentialChildren(
    parentId: string,
    allNodes: Node[],
    allEdges: Edge[]
): Node[] {
    // Get all children of the group
    const allChildren = getChildNodes(parentId, allNodes);

    // Sort children by position (left to right, then top to bottom)
    const sortedChildren = allChildren.sort((a, b) => {
        // First sort by Y position (top to bottom)
        if (Math.abs(a.position.y - b.position.y) > 10) {
            return a.position.y - b.position.y;
        }
        // Then by X position (left to right)
        return a.position.x - b.position.x;
    });

    return sortedChildren;
}

/**
 * Group child nodes by their level (depth from root) in the graph
 * Nodes at the same level are parallel branches
 * 
 * @param parentId - The ID of the parent group node
 * @param allNodes - Array of all nodes in the workflow
 * @param allEdges - Array of all edges in the workflow
 * @returns Array of levels, where each level is an array of nodes
 * 
 * @example
 * ```typescript
 * const levels = groupChildrenByLevel('group-1', nodes, edges);
 * // Returns: [[node1], [node2, node3], [node4]] - parallel nodes at same level
 * ```
 */
export function groupChildrenByLevel(
    parentId: string,
    allNodes: Node[],
    allEdges: Edge[]
): Node[][] {
    const children = getChildNodes(parentId, allNodes);

    if (children.length === 0) {
        return [];
    }

    // Find root nodes (nodes with no incoming edges from siblings)
    const childIds = new Set(children.map(n => n.id));
    const roots = children.filter(child => {
        const incomingEdges = allEdges.filter(e =>
            e.target === child.id && childIds.has(e.source)
        );
        return incomingEdges.length === 0;
    });

    // BFS to assign levels
    const levels: Node[][] = [];
    const visited = new Set<string>();
    let currentLevel = roots;

    while (currentLevel.length > 0) {
        levels.push(currentLevel);
        currentLevel.forEach(n => visited.add(n.id));

        // Find next level (children of current level nodes)
        const nextLevel: Node[] = [];
        currentLevel.forEach(node => {
            const outgoingEdges = allEdges.filter(e =>
                e.source === node.id && childIds.has(e.target)
            );
            outgoingEdges.forEach(edge => {
                const targetNode = children.find(n => n.id === edge.target);
                if (targetNode && !visited.has(targetNode.id) && !nextLevel.includes(targetNode)) {
                    nextLevel.push(targetNode);
                }
            });
        });

        currentLevel = nextLevel;
    }

    return levels;
}

/**
 * Get the maximum number of nodes that appear in parallel at any single level
 * 
 * @param parentId - The ID of the parent group node
 * @param allNodes - Array of all nodes in the workflow
 * @param allEdges - Array of all edges in the workflow
 * @returns Maximum number of parallel nodes at any level
 */
export function getMaxParallelNodesAtAnyLevel(
    parentId: string,
    allNodes: Node[],
    allEdges: Edge[]
): number {
    const levels = groupChildrenByLevel(parentId, allNodes, allEdges);
    if (levels.length === 0) return 0;
    return Math.max(...levels.map(level => level.length));
}

/**
 * Get the number of levels in the node hierarchy
 * 
 * @param parentId - The ID of the parent group node
 * @param allNodes - Array of all nodes in the workflow
 * @param allEdges - Array of all edges in the workflow
 * @returns Number of distinct levels
 */
export function getLevelCount(
    parentId: string,
    allNodes: Node[],
    allEdges: Edge[]
): number {
    const levels = groupChildrenByLevel(parentId, allNodes, allEdges);
    return levels.length;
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
 * calculateNodeDepth('group-1', nodes, edges); // Returns 2
 * 
 * // Node with nested children (children have their own children)
 * calculateNodeDepth('group-2', nodes, edges); // Returns 3+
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

    // Priority: style > measured > schema
    const width =
        node.style?.width
        || node.measured?.width
        || schemaDimensions.width;

    const height =
        node.style?.height
        || node.measured?.height
        || schemaDimensions.height;

    return { width: Number(width), height: Number(height) };
}

/**
 * Calculate the required width for a group node to fit all its children
 * 
 * The calculation depends on layout direction:
 * - Vertical (down): Width = widest child + padding
 * - Horizontal (right): Width = sum of widths + spacing + padding
 * 
 * @param parentId - The ID of the parent group node
 * @param allNodes - Array of all nodes in the workflow
 * @param allEdges - Array of all edges in the workflow
 * @param schema - The workflow schema containing layout configuration
 * @param layoutDirection - Layout direction ('down' for vertical, 'right' for horizontal)
 * @returns The required width in pixels
 * 
 * @example
 * ```typescript
 * const width = calculateRequiredGroupWidth('group-1', nodes, edges, schema, 'down');
 * // Vertical: paddingX + max(child widths) + paddingX
 * // Horizontal: paddingX + sum(child widths) + spacing + paddingX
 * ```
 */
export function calculateRequiredGroupWidth(
    parentId: string,
    allNodes: Node[],
    allEdges: Edge[],
    schema: WorkflowSchema,
    layoutDirection: LayoutDirection = 'down'
): number {
    const { paddingX, spacingX } = getGroupLayoutConfig(schema);
    const children = getChildNodes(parentId, allNodes);

    if (children.length === 0) {
        return paddingX * 2 + 300;
    }

    const levels = groupChildrenByLevel(parentId, allNodes, allEdges);

    if (layoutDirection === 'down') {
        // Vertical: parallel branches are horizontal
        // Find the level with most nodes, sum their widths
        // Use verticalOffset (ranksep) for consistent spacing
        const verticalOffset = schema.layout?.defaultVerticalOffset ?? WORKFLOW_DEFAULTS.global.layout.defaultVerticalOffset;
        let maxLevelWidth = 0;
        for (const level of levels) {
            const levelWidth = level.reduce((sum, node) => {
                const { width } = getNodeDimensions(node, schema);
                return sum + width;
            }, 0);
            const levelSpacing = (level.length - 1) * verticalOffset;
            maxLevelWidth = Math.max(maxLevelWidth, levelWidth + levelSpacing);
        }
        return paddingX + maxLevelWidth + paddingX;
    } else {
        // Horizontal: flow is left-to-right (sequential)
        // Each level takes space = widest node in that level
        // Use verticalOffset (ranksep) for spacing between sequential levels
        const verticalOffset = schema.layout?.defaultVerticalOffset ?? WORKFLOW_DEFAULTS.global.layout.defaultVerticalOffset;
        let totalWidth = 0;
        for (const level of levels) {
            const maxWidthInLevel = Math.max(...level.map(node => {
                const { width } = getNodeDimensions(node, schema);
                return width;
            }));
            totalWidth += maxWidthInLevel;
        }
        const levelSpacing = (levels.length - 1) * verticalOffset;
        return paddingX + totalWidth + levelSpacing + paddingX;
    }
}

/**
 * Calculate the required height for a group node to fit all its children
 * 
 * The calculation depends on layout direction:
 * - Vertical (down): Height = sum of heights + spacing + padding
 * - Horizontal (right): Height = tallest child + padding
 * 
 * @param parentId - The ID of the parent group node
 * @param allNodes - Array of all nodes in the workflow
 * @param allEdges - Array of all edges in the workflow
 * @param schema - The workflow schema containing layout configuration
 * @param layoutDirection - Layout direction ('down' for vertical, 'right' for horizontal)
 * @returns The required height in pixels
 * 
 * @example
 * ```typescript
 * const height = calculateRequiredGroupHeight('group-1', nodes, edges, schema, 'down');
 * // Vertical: headerHeight + paddingY + sum(heights) + spacing + paddingY
 * // Horizontal: headerHeight + paddingY + max(heights) + paddingY
 * ```
 */
export function calculateRequiredGroupHeight(
    parentId: string,
    allNodes: Node[],
    allEdges: Edge[],
    schema: WorkflowSchema,
    layoutDirection: LayoutDirection = 'down'
): number {
    const { paddingY, headerHeight, spacingY, spacingX } = getGroupLayoutConfig(schema);
    const verticalOffset = schema.layout?.defaultVerticalOffset ?? 100;
    const children = getChildNodes(parentId, allNodes);

    if (children.length === 0) {
        return headerHeight + paddingY + 200 + paddingY;
    }

    const levels = groupChildrenByLevel(parentId, allNodes, allEdges);

    if (layoutDirection === 'down') {
        // Vertical: flow is top-to-bottom
        // Each level takes space = tallest node in that level
        let totalHeight = 0;
        for (const level of levels) {
            const maxHeightInLevel = Math.max(...level.map(node => {
                const { height } = getNodeDimensions(node, schema);
                return height;
            }));
            totalHeight += maxHeightInLevel;
        }
        const levelSpacing = (levels.length - 1) * verticalOffset;
        return headerHeight + paddingY + totalHeight + levelSpacing + paddingY;
    } else {
        // Horizontal: parallel branches are vertical
        // Find the level with most nodes, sum their heights
        // Use spacingX (nodesep) for spacing between parallel nodes
        let maxLevelHeight = 0;
        for (const level of levels) {
            const levelHeight = level.reduce((sum, node) => {
                const { height } = getNodeDimensions(node, schema);
                return sum + height;
            }, 0);
            const levelSpacing = (level.length - 1) * spacingX;
            maxLevelHeight = Math.max(maxLevelHeight, levelHeight + levelSpacing);
        }
        return headerHeight + paddingY + maxLevelHeight + paddingY;
    }
}

/**
 * Update a group node's dimensions and center it by adjusting X position
 * 
 * When a group's width changes (due to adding/removing children), this function:
 * 1. Calculates the width delta (new width - current width)
 * 2. Adjusts the X position by -widthDelta/2 to keep it centered
 * 3. Updates both position and style in the node
 * 
 * This ensures that when a group grows or shrinks, it expands/contracts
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

