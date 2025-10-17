import { Node, Edge } from '@xyflow/react';
import { NodeType, WorkflowSchema } from '../../model/workflow-schema.types';
import { getNodeDimensionsHelper } from '../../utils/workflow-utils';

/**
 * Default constants for group node spacing and padding
 * These are used as fallbacks when not specified in the schema
 */
const DEFAULT_GROUP_NODE_SPACING_X = 50; // Horizontal spacing between child nodes
const DEFAULT_GROUP_NODE_SPACING_Y = 50; // Vertical spacing between levels
const DEFAULT_GROUP_PADDING_X = 100; // Left/right padding inside group
const DEFAULT_GROUP_PADDING_Y = 100; // Top/bottom padding inside group
const DEFAULT_GROUP_HEADER_HEIGHT = 64; // Height of the fixed header (title + border + margins)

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
    const groupLayout = schema?.layout?.groupNodeLayout;

    return {
        spacingX: groupLayout?.spacingX ?? DEFAULT_GROUP_NODE_SPACING_X,
        spacingY: groupLayout?.spacingY ?? DEFAULT_GROUP_NODE_SPACING_Y,
        paddingX: groupLayout?.paddingX ?? DEFAULT_GROUP_PADDING_X,
        paddingY: groupLayout?.paddingY ?? DEFAULT_GROUP_PADDING_Y,
        headerHeight: groupLayout?.headerHeight ?? DEFAULT_GROUP_HEADER_HEIGHT,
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
    if (!schema.layout) {
        throw new Error('Layout configuration is required in schema');
    }

    const { defaultNodeSize, defaultGroupSize } = schema.layout;

    if (!defaultNodeSize || !defaultGroupSize) {
        throw new Error('Layout configuration must include defaultNodeSize and defaultGroupSize');
    }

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
 * Formula: paddingX + sum(child widths) + spacing between children + paddingX
 * 
 * @param parentId - The ID of the parent group node
 * @param allNodes - Array of all nodes in the workflow
 * @param schema - The workflow schema containing layout configuration
 * @returns The required width in pixels
 * 
 * @example
 * ```typescript
 * const width = calculateRequiredGroupWidth('parallel-1', nodes, schema);
 * // Returns: paddingX + (300 + 300 + 300) + (2 * spacingX) + paddingX
 * ```
 */
export function calculateRequiredGroupWidth(
    parentId: string,
    allNodes: Node[],
    schema: WorkflowSchema
): number {
    // Get group layout configuration from schema
    const { paddingX, spacingX } = getGroupLayoutConfig(schema);

    // Get all direct children
    const children = getChildNodes(parentId, allNodes);

    // If no children, return minimum width
    if (children.length === 0) {
        return paddingX * 2 + 300; // Padding + minimum content width
    }

    // Calculate total width of all children
    const totalChildWidth = children.reduce((sum, child) => {
        const { width } = getNodeDimensions(child, schema);
        return sum + width;
    }, 0);

    // Calculate spacing between children
    const spacingWidth = (children.length - 1) * spacingX;

    // Total width = left padding + children widths + spacing + right padding
    return paddingX + totalChildWidth + spacingWidth + paddingX;
}

/**
 * Calculate the required height for a group node to fit all its children and descendants
 * 
 * This function:
 * 1. Finds all direct children of the group
 * 2. For each child, calculates how much vertical space it needs (including nested descendants)
 * 3. Takes the maximum vertical space among all children
 * 4. Adds header height, top padding, and bottom padding
 * 
 * Formula for each child's vertical space:
 * - child_height + (depth - 1) * (default_node_height + vertical_spacing)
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
 * // Returns: headerHeight + paddingY + max_child_vertical_space + paddingY
 * ```
 */
export function calculateRequiredGroupHeight(
    parentId: string,
    allNodes: Node[],
    allEdges: Edge[],
    schema: WorkflowSchema
): number {
    // Get group layout configuration from schema
    const { paddingY, spacingY, headerHeight } = getGroupLayoutConfig(schema);

    // Get all direct children
    const children = getChildNodes(parentId, allNodes);

    // If no children, return minimum height (header + padding + some content space)
    if (children.length === 0) {
        return headerHeight + paddingY + 200 + paddingY;
    }

    if (!schema.layout) {
        throw new Error('Layout configuration is required in schema');
    }

    const { defaultNodeSize } = schema.layout;

    if (!defaultNodeSize) {
        throw new Error('Layout configuration must include defaultNodeSize');
    }

    // Calculate vertical space needed for each child (including its descendants)
    const childVerticalSpaces = children.map(child => {
        const { height } = getNodeDimensions(child, schema);
        const depth = calculateNodeDepth(child.id, allNodes, allEdges);

        // If depth > 1, need space for nested levels
        // Each additional level needs: node_height + spacing
        const nestedLevelsSpace = (depth - 1) * (defaultNodeSize.height + spacingY);

        return height + nestedLevelsSpace;
    });

    // Find the maximum vertical space among all children
    const maxVerticalSpace = Math.max(...childVerticalSpaces);

    // Total height = header height + top padding + max child vertical space + bottom padding
    return headerHeight + paddingY + maxVerticalSpace + paddingY;
}

