import { Node, Edge } from '@xyflow/react';
import { NodeType, WorkflowSchema } from '../model/workflow-schema.types';
import { applySchemaConstraints } from '../model/schema-parser';

/**
 * Calculate the position for a new node below the source node with horizontal centering
 * 
 * New nodes are always placed below the source node, centered horizontally so that
 * the middle of the child aligns with the middle of the parent.
 * This ensures consistent layout regardless of which handle is used to create the connection.
 * 
 * @param sourceNode - The node from which the connection originates
 * @param newNodeType - The type of the new node being created
 * @param schema - The workflow schema containing layout configuration (required)
 * @returns The calculated position for the new node
 * @throws Error if schema or required layout configuration is missing
 * 
 * @example
 * ```ts
 * const newPosition = calculateNodePosition(sourceNode, 'approval', workflowSchema);
 * // { x: 150, y: 350 } - center aligned with source node
 * ```
 */
export function calculateNodePosition(
    sourceNode: Node,
    newNodeType: NodeType,
    schema: WorkflowSchema | null
): { x: number; y: number } {
    // Validate schema is provided
    if (!schema) {
        throw new Error('Schema is required for node position calculation');
    }

    if (!schema.layout) {
        throw new Error('Layout configuration is required in schema');
    }

    const { defaultVerticalOffset, defaultNodeSize, defaultGroupSize } = schema.layout;

    if (!defaultVerticalOffset || !defaultNodeSize || !defaultGroupSize) {
        throw new Error('Layout configuration must include defaultVerticalOffset, defaultNodeSize, and defaultGroupSize');
    }

    // Get source node dimensions - try measured first, then style, then schema defaults
    const sourceNodeSchema = schema.nodeSchemas[sourceNode.type as NodeType];
    const isSourceGroupNode = sourceNodeSchema?.constraints?.canHaveChildren ?? false;

    const sourceWidth = sourceNode.measured?.width
        || (typeof sourceNode.style?.width === 'number' ? sourceNode.style.width : undefined)
        || (isSourceGroupNode ? defaultGroupSize.width : defaultNodeSize.width);

    const sourceHeight = sourceNode.measured?.height
        || (typeof sourceNode.style?.height === 'number' ? sourceNode.style.height : undefined)
        || (isSourceGroupNode ? defaultGroupSize.height : defaultNodeSize.height);

    const sourceX = sourceNode.position.x;
    const sourceY = sourceNode.position.y;

    // Determine if new node is a group based on its schema
    const newNodeSchema = schema.nodeSchemas[newNodeType];
    const isNewGroupNode = newNodeSchema?.constraints?.canHaveChildren ?? false;
    const newNodeWidth = isNewGroupNode ? defaultGroupSize.width : defaultNodeSize.width;

    // Calculate centered X position: align the centers of both nodes
    // sourceCenter = sourceX + (sourceWidth / 2)
    // newX = sourceCenter - (newNodeWidth / 2)
    // Simplified: newX = sourceX + (sourceWidth / 2) - (newNodeWidth / 2)
    const newX = sourceX + (sourceWidth / 2) - (newNodeWidth / 2);

    // Calculate Y position: always below the source node
    const newY = sourceY + sourceHeight + defaultVerticalOffset;

    return { x: newX, y: newY };
}

/**
 * Generate a unique node ID using timestamp and random string
 * 
 * @param nodeType - The type of node to create an ID for
 * @returns A unique node ID in the format: `{nodeType}-{timestamp}-{random}`
 * 
 * @example
 * ```ts
 * const id = generateNodeId('approval');
 * // 'approval-1634567890123-a3b5c'
 * ```
 */
export function generateNodeId(nodeType: NodeType): string {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substr(2, 5);
    return `${nodeType}-${timestamp}-${random}`;
}

/**
 * Create a new node with schema constraints applied and initial dimensions
 * 
 * @param nodeType - The type of node to create
 * @param position - The position where the node should be placed
 * @param data - The node data
 * @param schema - The workflow schema containing constraints and layout config
 * @returns A new node with schema constraints applied
 * @throws Error if schema or layout configuration is missing
 * 
 * @example
 * ```ts
 * const newNode = createNodeWithConstraints(
 *   'approval',
 *   { x: 100, y: 200 },
 *   { label: 'Approval Step' },
 *   workflowSchema
 * );
 * ```
 */
export function createNodeWithConstraints(
    nodeType: NodeType,
    position: { x: number; y: number },
    data: Record<string, unknown>,
    schema: WorkflowSchema | null
): Node {
    if (!schema) {
        throw new Error('Schema is required for node creation');
    }

    if (!schema.layout) {
        throw new Error('Layout configuration is required in schema');
    }

    const { defaultNodeSize, defaultGroupSize } = schema.layout;

    if (!defaultNodeSize || !defaultGroupSize) {
        throw new Error('Layout configuration must include defaultNodeSize and defaultGroupSize');
    }

    const nodeId = generateNodeId(nodeType);

    // Determine if this is a group node based on schema
    const nodeSchema = schema.nodeSchemas[nodeType];
    const isGroupNode = nodeSchema?.constraints?.canHaveChildren ?? false;

    // Get dimensions based on node type
    const { width, height } = isGroupNode ? defaultGroupSize : defaultNodeSize;

    // Create new node with explicit dimensions
    const newNode: Node = {
        id: nodeId,
        type: nodeType,
        position,
        data,
        style: {
            width,
            height,
        },
    };

    // Apply schema constraints
    const constrainedNodes = applySchemaConstraints([newNode], schema);

    return constrainedNodes[0];
}

/**
 * Represents a node in sequential order with its upstream connection
 * This tracks the FLOW connection (via edges) for TOP-LEVEL nodes only
 * (nodes with parentId are excluded as they're positioned inside parent containers)
 */
export interface SequentialNodeOrder {
    nodeId: string;
    sourceNodeId: string | null; // The node that connects TO this node via an edge
}

/**
 * Builds a sequential list of top-level nodes based on their flow connections (edges)
 * 
 * Performs a breadth-first traversal starting from root nodes (nodes with no incoming edges)
 * to create a sequential ordering based on the workflow execution flow.
 * 
 * **Important:** This ONLY includes top-level nodes. Nodes with a `parentId` property
 * are excluded because they are positioned inside their parent containers.
 * 
 * @param edges - Array of edges connecting nodes
 * @param nodes - Array of all nodes (used to check for parentId)
 * @returns Array of top-level nodes in sequential order with their source connections
 */
export function buildSequentialOrder(
    edges: Edge[],
    nodes: Node[]
): SequentialNodeOrder[] {
    // Filter to only top-level nodes (exclude nodes with parentId)
    const topLevelNodes = nodes.filter(node => !node.parentId);
    const topLevelNodeIds = new Set(topLevelNodes.map(n => n.id));

    // Build connection mappings based on edges (only between top-level nodes)
    const targetMap = new Map<string, string[]>(); // source -> [targets]
    const sourceMap = new Map<string, string>(); // target -> source

    edges.forEach(edge => {
        // Only track connections between top-level nodes
        if (!topLevelNodeIds.has(edge.source) || !topLevelNodeIds.has(edge.target)) {
            return;
        }

        // Track what this source connects to
        if (!targetMap.has(edge.source)) {
            targetMap.set(edge.source, []);
        }
        targetMap.get(edge.source)!.push(edge.target);

        // Track where this target receives connection from
        sourceMap.set(edge.target, edge.source);
    });

    // Find root nodes (top-level nodes with no incoming edges)
    const rootNodes = topLevelNodes.filter(node => !sourceMap.has(node.id));

    // Build sequential order using BFS
    const sequentialOrder: SequentialNodeOrder[] = [];
    const visited = new Set<string>();
    const queue: string[] = rootNodes.map(n => n.id);

    while (queue.length > 0) {
        const nodeId = queue.shift()!;

        if (visited.has(nodeId)) continue;
        visited.add(nodeId);

        sequentialOrder.push({
            nodeId,
            sourceNodeId: sourceMap.get(nodeId) || null,
        });

        // Add connected targets to queue
        const targets = targetMap.get(nodeId) || [];
        queue.push(...targets);
    }

    return sequentialOrder;
}

/**
 * Adjusts positions of top-level nodes starting from a source node
 * 
 * This function:
 * - Uses sequential order to find top-level nodes downstream from source
 * - Repositions all downstream nodes based on their source nodes
 * - Centers nodes horizontally under their sources
 * - Only adjusts TOP-LEVEL nodes (nodes with parentId are ignored)
 * 
 * @param nodes - Current array of nodes
 * @param edges - Current array of edges showing connections
 * @param schema - Workflow schema with layout configuration
 * @param sourceNodeId - ID of the node to start positioning from (only descendants are adjusted)
 * @returns Updated nodes array with adjusted positions
 */
export function adjustNodesPositions(
    nodes: Node[],
    edges: Edge[],
    schema: WorkflowSchema | null,
    sourceNodeId: string
): Node[] {
    if (!schema?.layout) return nodes;

    // Build sequential order based on edge connections (only top-level nodes)
    const sequentialOrder = buildSequentialOrder(edges, nodes);

    console.log('🔍 adjustNodesPositions called with sourceNodeId:', sourceNodeId);
    console.log('📋 Sequential order:', sequentialOrder);

    // Find the position of source node in sequential order
    const sourceIndex = sequentialOrder.findIndex(item => item.nodeId === sourceNodeId);
    if (sourceIndex === -1) {
        console.log('❌ Source node not found in sequential order');
        return nodes;
    }

    console.log('📍 Source index:', sourceIndex);

    // Get nodes that come after source (downstream nodes via edges)
    const downstreamOrder = sequentialOrder.slice(sourceIndex + 1); // Start AFTER source node

    console.log('⬇️ Downstream order:', downstreamOrder);

    // Create a map for quick node lookup
    const nodeMap = new Map(nodes.map(node => [node.id, { ...node }]));

    // Adjust positions for downstream top-level nodes
    downstreamOrder.forEach(item => {
        const sourceNode = nodeMap.get(item.sourceNodeId!);
        const currentNode = nodeMap.get(item.nodeId);

        console.log(`🔄 Processing ${item.nodeId}, source: ${item.sourceNodeId}`);

        if (!sourceNode || !currentNode) {
            console.log(`⚠️ Missing node: sourceNode=${!!sourceNode}, currentNode=${!!currentNode}`);
            return;
        }

        // Calculate new position based on source node
        const newPosition = calculateNodePosition(
            sourceNode,
            currentNode.type as NodeType,
            schema
        );

        console.log(`✅ Repositioning ${item.nodeId} from`, currentNode.position, 'to', newPosition);

        // Update node position
        currentNode.position = newPosition;
    });

    // Convert map back to array
    return Array.from(nodeMap.values());
}

