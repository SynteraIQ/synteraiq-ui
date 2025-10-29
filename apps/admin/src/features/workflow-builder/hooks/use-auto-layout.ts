import dagre from '@dagrejs/dagre';
import { Node, Edge } from '@xyflow/react';
import { WorkflowSchema } from '../model/workflow-schema.types';
import { WORKFLOW_DEFAULTS } from '../model/workflow-constants';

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

    console.log(`🎨 Applying dagre auto-layout (${direction}):`, {
        totalNodes: nodes.length,
        topLevelNodes: topLevelNodes.length,
        childNodes: childNodes.length,
        direction,
        rankdir,
    });

    // Add only top-level nodes to dagre graph
    topLevelNodes.forEach(node => {
        // Get node dimensions (prioritize measured > style > schema defaults)
        const width = node.measured?.width
            || (typeof node.style?.width === 'number' ? node.style.width : undefined)
            || schema.layout?.defaultNodeSize?.width
            || WORKFLOW_DEFAULTS.node.layout.width;

        const height = node.measured?.height
            || (typeof node.style?.height === 'number' ? node.style.height : undefined)
            || schema.layout?.defaultNodeSize?.height
            || WORKFLOW_DEFAULTS.node.layout.height;

        dagreGraph.setNode(node.id, { width, height });
    });

    // Add only edges between top-level nodes
    edges.forEach(edge => {
        const sourceNode = nodes.find(n => n.id === edge.source);
        const targetNode = nodes.find(n => n.id === edge.target);

        // Only add edge if both source and target are top-level nodes
        if (sourceNode && targetNode && !sourceNode.parentId && !targetNode.parentId) {
            dagreGraph.setEdge(edge.source, edge.target);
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
    const layoutedNodes = nodes.map(node => {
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

    console.log('✅ Dagre auto-layout complete');

    return layoutedNodes;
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

