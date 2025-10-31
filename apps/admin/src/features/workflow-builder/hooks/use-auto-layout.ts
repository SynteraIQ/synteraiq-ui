import dagre from '@dagrejs/dagre';
import { Node, Edge } from '@xyflow/react';
import { WorkflowSchema } from '../model/workflow-schema.types';
import { WORKFLOW_DEFAULTS } from '../model/workflow-constants';
import { getGroupLayoutConfig, getNodeDimensions } from '../nodes/groups/group-node.utils';

/**
 * Layout direction for workflow visualization
 * - 'down': Vertical layout (top to bottom)
 * - 'right': Horizontal layout (left to right)
 */
export type LayoutDirection = 'down' | 'right';

/**
 * Apply dagre auto-layout algorithm to workflow nodes
 * 
 * This function:
 * - Uses dagre to automatically position top-level nodes
 * - Preserves group node internal layouts (nodes with parentId are not repositioned)
 * - Respects node dimensions from schema and measured sizes
 * - Supports both vertical (down) and horizontal (right) layouts
 * 
 * @param nodes - Array of all nodes in the workflow
 * @param edges - Array of all edges in the workflow
 * @param direction - Layout direction ('down' for vertical, 'right' for horizontal)
 * @param schema - Workflow schema containing layout configuration
 * @returns Updated nodes array with new positions calculated by dagre
 * 
 * @example
 * ```ts
 * const layoutedNodes = applyAutoLayout(nodes, edges, 'down', schema);
 * setNodes(layoutedNodes);
 * ```
 */
export function applyAutoLayout(
    nodes: Node[],
    edges: Edge[],
    direction: LayoutDirection,
    schema: WorkflowSchema | null
): Node[] {
    if (!schema?.layout) {
        console.warn('Schema layout configuration missing, returning nodes unchanged');
        return nodes;
    }

    console.log('[layout] Applying dagre auto-layout:', {
        direction,
        schema,
    });

    // Create a new dagre graph
    const dagreGraph = new dagre.graphlib.Graph();
    dagreGraph.setDefaultEdgeLabel(() => ({}));

    // Configure graph layout
    const rankdir = direction === 'down' ? 'TB' : 'LR'; // TB = Top to Bottom, LR = Left to Right
    const nodesep = schema.layout.groupNodeLayout?.spacingX ?? WORKFLOW_DEFAULTS.group.layout.groupNodeLayout.spacingX;
    const ranksep = schema.layout.defaultVerticalOffset ?? WORKFLOW_DEFAULTS.global.layout.defaultVerticalOffset;

    dagreGraph.setGraph({
        rankdir,
        nodesep,
        ranksep,
        marginx: 50,
        marginy: 50,
    });

    // Separate top-level nodes from child nodes
    const topLevelNodes = nodes.filter(node => !node.parentId);
    const childNodes = nodes.filter(node => node.parentId);



    // Add only top-level nodes to dagre graph
    topLevelNodes.forEach(node => {
        // Get node dimensions (prioritize measured > style > schema defaults)
        const width = getNodeDimensions(node, schema).width;
        const height = getNodeDimensions(node, schema).height;

        dagreGraph.setNode(node.id, { width, height });
    });

    // Group nodes by their branch (true/false) for proper positioning
    const trueBranchNodes = new Set<string>();
    const falseBranchNodes = new Set<string>();

    // First pass: identify which nodes belong to which branch
    edges.forEach(edge => {
        if (edge.sourceHandle?.includes('-true')) {
            trueBranchNodes.add(edge.target);
        } else if (edge.sourceHandle?.includes('-false')) {
            falseBranchNodes.add(edge.target);
        }
    });

    // Add only edges between top-level nodes
    edges.forEach(edge => {
        const sourceNode = nodes.find(n => n.id === edge.source);
        const targetNode = nodes.find(n => n.id === edge.target);

        // Only add edge if both source and target are top-level nodes
        if (sourceNode && targetNode && !sourceNode.parentId && !targetNode.parentId) {
            // Add edge with weight hint for conditional branches
            const edgeConfig: any = {};

            // Add weight to encourage proper left/right positioning
            if (edge.sourceHandle?.includes('-true')) {
                edgeConfig.weight = 2;  // Higher weight for true branches
            } else if (edge.sourceHandle?.includes('-false')) {
                edgeConfig.weight = 2;  // Higher weight for false branches
            }

            dagreGraph.setEdge(edge.source, edge.target, edgeConfig);
        }
    });

    // Run dagre layout algorithm
    dagre.layout(dagreGraph);

    // Create a map of node positions from dagre
    const layoutedPositions = new Map<string, { x: number; y: number }>();

    topLevelNodes.forEach(node => {
        const nodeWithPosition = dagreGraph.node(node.id);
        if (nodeWithPosition) {
            // Dagre returns center position, we need top-left corner
            // So we subtract half the width and height
            layoutedPositions.set(node.id, {
                x: nodeWithPosition.x - nodeWithPosition.width / 2,
                y: nodeWithPosition.y - nodeWithPosition.height / 2,
            });
        }
    });

    // Apply new positions to nodes
    let layoutedNodes = nodes.map(node => {
        // Only update top-level nodes, preserve child node positions (handled by group layout)
        if (node.parentId) {
            return node;
        }

        const newPosition = layoutedPositions.get(node.id);
        if (newPosition) {
            console.log(`📍 Repositioning ${node.id} from (${node.position.x}, ${node.position.y}) to (${newPosition.x}, ${newPosition.y})`);
            return {
                ...node,
                position: newPosition,
            };
        }

        return node;
    });

    // Fix conditional branch ordering based on layout direction
    // Vertical (down): True should be left, False should be right (swap X)
    // Horizontal (right): True should be top, False should be bottom (swap Y)
    edges.forEach(edge => {
        if (edge.sourceHandle?.includes('-true') || edge.sourceHandle?.includes('-false')) {
            const sourceNode = layoutedNodes.find(n => n.id === edge.source);
            if (!sourceNode) return;

            // Find both True and False children of this source
            const trueEdge = edges.find(e =>
                e.source === edge.source && e.sourceHandle?.includes('-true')
            );
            const falseEdge = edges.find(e =>
                e.source === edge.source && e.sourceHandle?.includes('-false')
            );

            if (trueEdge && falseEdge) {
                const trueChildIndex = layoutedNodes.findIndex(n => n.id === trueEdge.target);
                const falseChildIndex = layoutedNodes.findIndex(n => n.id === falseEdge.target);

                if (trueChildIndex >= 0 && falseChildIndex >= 0) {
                    const trueChild = layoutedNodes[trueChildIndex];
                    const falseChild = layoutedNodes[falseChildIndex];

                    // Only swap if both are top-level
                    if (!trueChild.parentId && !falseChild.parentId) {
                        if (direction === 'down') {
                            // Vertical layout: check X positions (left/right)
                            if (falseChild.position.x < trueChild.position.x) {
                                console.log(`🔄 Swapping X positions for branches from ${sourceNode.id}:`);
                                console.log(`   True: ${trueChild.position.x} ↔️ False: ${falseChild.position.x}`);

                                // Swap X positions
                                const tempX = trueChild.position.x;
                                layoutedNodes[trueChildIndex] = {
                                    ...trueChild,
                                    position: { ...trueChild.position, x: falseChild.position.x }
                                };
                                layoutedNodes[falseChildIndex] = {
                                    ...falseChild,
                                    position: { ...falseChild.position, x: tempX }
                                };
                            }
                        } else {
                            // Horizontal layout: check Y positions (top/bottom)
                            if (falseChild.position.y < trueChild.position.y) {
                                console.log(`🔄 Swapping Y positions for branches from ${sourceNode.id}:`);
                                console.log(`   True: ${trueChild.position.y} ↔️ False: ${falseChild.position.y}`);

                                // Swap Y positions
                                const tempY = trueChild.position.y;
                                layoutedNodes[trueChildIndex] = {
                                    ...trueChild,
                                    position: { ...trueChild.position, y: falseChild.position.y }
                                };
                                layoutedNodes[falseChildIndex] = {
                                    ...falseChild,
                                    position: { ...falseChild.position, y: tempY }
                                };
                            }
                        }
                    }
                }
            }
        }
    });

    console.log('✅ Dagre auto-layout complete');

    return layoutedNodes;
}

/**
 * Apply dagre auto-layout to children within a group node
 * 
 * This function:
 * - Filters nodes to only children of the specified parent
 * - Applies dagre layout to those children
 * - Adjusts positions to be relative to group's top-left corner (including padding and header)
 * - Calculates required group dimensions based on actual dagre output
 * - Returns all nodes with updated child positions and calculated dimensions
 * 
 * @param parentId - The ID of the parent group node
 * @param nodes - Array of all nodes in the workflow
 * @param edges - Array of all edges in the workflow
 * @param direction - Layout direction ('down' for vertical, 'right' for horizontal)
 * @param schema - Workflow schema containing layout configuration
 * @returns Object with updated nodes and calculated group dimensions
 * 
 * @example
 * ```ts
 * const result = applyAutoLayoutToGroupChildren('group-1', nodes, edges, 'down', schema);
 * setNodes(result.nodes);
 * // Use result.groupDimensions.width and result.groupDimensions.height
 * ```
 */
export function applyAutoLayoutToGroupChildren(
    parentId: string,
    nodes: Node[],
    edges: Edge[],
    direction: LayoutDirection,
    schema: WorkflowSchema | null
): { nodes: Node[]; groupDimensions: { width: number; height: number } } {
    if (!schema?.layout) {
        console.warn('Schema layout configuration missing, returning nodes unchanged');
        return {
            nodes,
            groupDimensions: {
                width: WORKFLOW_DEFAULTS.group.layout.width,
                height: WORKFLOW_DEFAULTS.group.layout.height
            }
        };
    }

    // Filter to only children of this group
    const childNodes = nodes.filter(n => n.parentId === parentId);

    if (childNodes.length === 0) {
        console.log(`⚠️ No children found for group ${parentId}`);
        const { paddingX, paddingY, headerHeight } = getGroupLayoutConfig(schema);

        // Use default node dimensions as minimum content dimensions
        const minContentWidth = WORKFLOW_DEFAULTS.node.layout.width;
        const minContentHeight = WORKFLOW_DEFAULTS.node.layout.height * 2; // Space for at least 2 nodes vertically

        return {
            nodes,
            groupDimensions: {
                width: paddingX * 2 + minContentWidth,
                height: paddingY * 2 + headerHeight + minContentHeight
            }
        };
    }

    // Filter edges to only those between children of this group
    const childEdges = edges.filter(e => {
        const source = nodes.find(n => n.id === e.source);
        const target = nodes.find(n => n.id === e.target);
        return source?.parentId === parentId && target?.parentId === parentId;
    });

    console.log(`🎨 Applying dagre to group ${parentId} children (${direction}):`, {
        children: childNodes.length,
        edges: childEdges.length,
    });

    // Create dagre graph for children
    const dagreGraph = new dagre.graphlib.Graph();
    dagreGraph.setDefaultEdgeLabel(() => ({}));

    // Configure graph layout
    const rankdir = direction === 'down' ? 'TB' : 'LR';
    const verticalOffset = schema.layout.defaultVerticalOffset ?? WORKFLOW_DEFAULTS.global.layout.defaultVerticalOffset;
    const spacingX = schema.layout.groupNodeLayout?.spacingX ?? WORKFLOW_DEFAULTS.group.layout.groupNodeLayout.spacingX;

    // Use consistent larger spacing (verticalOffset) for node separation in vertical mode
    // Use spacingX for node separation in horizontal mode
    const nodesep = direction === 'down' ? verticalOffset : spacingX;
    const ranksep = direction === 'down' ? verticalOffset : verticalOffset;

    dagreGraph.setGraph({
        rankdir,
        nodesep,
        ranksep,
        marginx: 0,
        marginy: 0,
    });

    // Add child nodes to dagre graph
    childNodes.forEach(node => {
        const width = getNodeDimensions(node, schema).width;

        const height = getNodeDimensions(node, schema).height;

        dagreGraph.setNode(node.id, { width, height });
    });

    // Add edges between children
    childEdges.forEach(edge => {
        dagreGraph.setEdge(edge.source, edge.target);
    });

    // Run dagre layout
    dagre.layout(dagreGraph);

    // Get group layout configuration
    const { paddingX, paddingY, headerHeight } = getGroupLayoutConfig(schema);

    // Calculate actual bounding box from dagre-positioned nodes
    let minX = Infinity, maxX = -Infinity;
    let minY = Infinity, maxY = -Infinity;

    childNodes.forEach(node => {
        const nodeWithPosition = dagreGraph.node(node.id);
        if (nodeWithPosition) {
            const nodeLeft = nodeWithPosition.x - nodeWithPosition.width / 2;
            const nodeRight = nodeWithPosition.x + nodeWithPosition.width / 2;
            const nodeTop = nodeWithPosition.y - nodeWithPosition.height / 2;
            const nodeBottom = nodeWithPosition.y + nodeWithPosition.height / 2;

            minX = Math.min(minX, nodeLeft);
            maxX = Math.max(maxX, nodeRight);
            minY = Math.min(minY, nodeTop);
            maxY = Math.max(maxY, nodeBottom);
        }
    });

    // Calculate required dimensions based on actual bounding box
    const contentWidth = maxX - minX;
    const contentHeight = maxY - minY;
    const requiredWidth = paddingX * 2 + contentWidth;
    const requiredHeight = paddingY * 2 + headerHeight + contentHeight;

    console.log(`📐 Calculated group dimensions from dagre:`, {
        contentWidth,
        contentHeight,
        requiredWidth,
        requiredHeight,
        boundingBox: { minX, maxX, minY, maxY }
    });

    // Extract positions from dagre and adjust for group offset
    const layoutedPositions = new Map<string, { x: number; y: number }>();

    childNodes.forEach(node => {
        const nodeWithPosition = dagreGraph.node(node.id);
        if (nodeWithPosition) {
            // Dagre returns center position, convert to top-left
            // Then add group padding and header offset
            layoutedPositions.set(node.id, {
                x: nodeWithPosition.x - nodeWithPosition.width / 2 + paddingX,
                y: nodeWithPosition.y - nodeWithPosition.height / 2 + paddingY + headerHeight,
            });
        }
    });

    // Apply new positions to child nodes
    const updatedNodes = nodes.map(node => {
        // Only update children of this specific group
        if (node.parentId !== parentId) {
            return node;
        }

        const newPosition = layoutedPositions.get(node.id);
        if (newPosition) {
            console.log(`📍 Repositioning child ${node.id} to (${newPosition.x}, ${newPosition.y})`);
            return {
                ...node,
                position: newPosition,
            };
        }

        return node;
    });

    console.log('✅ Group children layout complete');

    return {
        nodes: updatedNodes,
        groupDimensions: {
            width: requiredWidth,
            height: requiredHeight
        }
    };
}

/**
 * React hook for applying auto-layout to workflow nodes
 * 
 * Returns a function that applies dagre-based auto-layout to the workflow.
 * This is a convenience wrapper around applyAutoLayout.
 * 
 * @returns Function to apply auto-layout
 * 
 * @example
 * ```tsx
 * function MyWorkflow() {
 *   const { applyAutoLayout } = useAutoLayout();
 *   const [nodes, setNodes] = useNodesState(initialNodes);
 *   
 *   const handleLayoutChange = (direction: LayoutDirection) => {
 *     const layouted = applyAutoLayout(nodes, edges, direction, schema);
 *     setNodes(layouted);
 *   };
 * }
 * ```
 */
export function useAutoLayout() {
    return {
        applyAutoLayout,
    };
}

