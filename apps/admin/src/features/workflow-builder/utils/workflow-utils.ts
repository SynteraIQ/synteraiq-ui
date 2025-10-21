import { Node, Edge } from '@xyflow/react';
import { NodeType, WorkflowSchema } from '../model/workflow-schema.types';
import { applySchemaConstraints } from '../model/schema-parser';
import { calculateRequiredGroupWidth, calculateRequiredGroupHeight, getGroupLayoutConfig } from '../nodes/groups/group-node.utils';

/**
 * Helper function to get dimensions for a specific node type
 * Checks node schema for node-specific dimensions and falls back to global defaults
 * 
 * @param nodeType - The type of node to get dimensions for
 * @param schema - The workflow schema containing layout configuration
 * @param defaultNodeSize - Default size for regular nodes
 * @param defaultGroupSize - Default size for group nodes
 * @returns Object with width and height dimensions
 */
export function getNodeDimensionsHelper(
    nodeType: NodeType,
    schema: WorkflowSchema,
    defaultNodeSize: { width: number; height: number },
    defaultGroupSize: { width: number; height: number }
): { width: number; height: number } {
    const nodeSchema = schema.nodeSchemas[nodeType];
    const isGroupNode = nodeSchema?.constraints?.canHaveChildren ?? false;

    // Check for node-specific dimensions in node schema first
    if (nodeSchema?.layout) {
        return {
            width: nodeSchema.layout.width,
            height: nodeSchema.layout.height
        };
    }

    // Fall back to global defaults based on node type
    return isGroupNode ? defaultGroupSize : defaultNodeSize;
}

/**
 * @deprecated Use getNodeDimensionsHelper instead
 * Helper function to get dimensions for a specific node type
 * Checks node schema for node-specific dimensions and falls back to global defaults
 */
function getNodeDimensions(
    nodeType: NodeType,
    schema: WorkflowSchema,
    defaultNodeSize: { width: number; height: number },
    defaultGroupSize: { width: number; height: number }
): { width: number; height: number } {
    return getNodeDimensionsHelper(nodeType, schema, defaultNodeSize, defaultGroupSize);
}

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

    // Get source node dimensions - try style first (for resized nodes), then measured, then schema defaults
    const sourceDimensions = getNodeDimensionsHelper(
        sourceNode.type as NodeType,
        schema,
        defaultNodeSize,
        defaultGroupSize
    );

    const sourceWidth = (typeof sourceNode.style?.width === 'number' ? sourceNode.style.width : undefined)
        || sourceNode.measured?.width
        || sourceDimensions.width;

    const sourceHeight = (typeof sourceNode.style?.height === 'number' ? sourceNode.style.height : undefined)
        || sourceNode.measured?.height
        || sourceDimensions.height;

    const sourceX = sourceNode.position.x;
    const sourceY = sourceNode.position.y;

    // Get new node dimensions from schema
    const newNodeDimensions = getNodeDimensionsHelper(
        newNodeType,
        schema,
        defaultNodeSize,
        defaultGroupSize
    );
    const newNodeWidth = newNodeDimensions.width;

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

    // Get dimensions for this specific node type using the helper function
    const { width, height } = getNodeDimensionsHelper(
        nodeType,
        schema,
        defaultNodeSize,
        defaultGroupSize
    );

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

    console.log('🔍 Sequential order:', sequentialOrder);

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

/**
 * Recalculates positions for ALL top-level nodes based on sequential order
 *
 * @deprecated Use `recalculateLayout` instead for comprehensive layout recalculation
 * that handles nested groups. This function is kept for backward compatibility.
 * 
 * This is more robust than incremental adjustment as it:
 * - Repositions all top-level nodes from scratch
 * - Uses actual node dimensions (including resized groups)
 * - Handles complex scenarios where parent groups resize
 *
 * @param nodes - Current array of all nodes
 * @param edges - Current array of edges
 * @param schema - Workflow schema with layout configuration
 * @returns Updated nodes array with recalculated positions
 */
export function recalculateTopLevelLayout(
    nodes: Node[],
    edges: Edge[],
    schema: WorkflowSchema | null
): Node[] {
    // Backward compatibility: call the new comprehensive function without triggerNodeId
    return recalculateLayout(nodes, edges, schema);
}

/**
 * Calculate how deeply a node is nested within parent groups
 * 
 * @param nodeId - The ID of the node to check
 * @param nodes - Array of all nodes
 * @returns Nesting depth (0 for top-level nodes, 1+ for nested nodes)
 * 
 * @example
 * ```ts
 * // Top-level node (no parentId)
 * getNodeNestingDepth('start-1', nodes); // Returns 0
 * 
 * // Node inside a group
 * getNodeNestingDepth('approval-1', nodes); // Returns 1
 * 
 * // Node inside a group that's inside another group
 * getNodeNestingDepth('nested-1', nodes); // Returns 2
 * ```
 */
function getNodeNestingDepth(nodeId: string, nodes: Node[]): number {
    const node = nodes.find(n => n.id === nodeId);

    // Top-level node has depth 0
    if (!node || !node.parentId) {
        return 0;
    }

    // Recursively calculate parent's depth and add 1
    return 1 + getNodeNestingDepth(node.parentId, nodes);
}

/**
 * Get all ancestor parent IDs for a node, ordered from immediate parent to root
 * 
 * @param nodeId - The ID of the node
 * @param nodes - Array of all nodes
 * @returns Array of ancestor parent IDs (immediate parent first, root last)
 * 
 * @example
 * ```ts
 * // Node inside parallel-1, which is inside sequential-1
 * getAncestorParentIds('approval-1', nodes);
 * // Returns: ['parallel-1', 'sequential-1']
 * ```
 */
function getAncestorParentIds(nodeId: string, nodes: Node[]): string[] {
    const node = nodes.find(n => n.id === nodeId);

    // No parent means no ancestors
    if (!node || !node.parentId) {
        return [];
    }

    // Recursively get parent's ancestors and prepend parent
    return [node.parentId, ...getAncestorParentIds(node.parentId, nodes)];
}

/**
 * Resize all ancestor groups of a node, bottom-up
 * 
 * This ensures that when a node is added or modified, all its ancestor groups
 * are properly resized to accommodate the changes, starting from the deepest
 * ancestor and working up to the root.
 * 
 * @param nodeId - The ID of the node whose ancestors should be resized
 * @param nodes - Current array of all nodes
 * @param edges - Current array of all edges
 * @param schema - Workflow schema with layout configuration
 * @returns Updated nodes array with resized ancestor groups
 * 
 * @example
 * ```ts
 * // Node inside parallel-1, which is inside sequential-1
 * const updatedNodes = resizeAllAncestorGroups('approval-1', nodes, edges, schema);
 * // parallel-1 is resized first, then sequential-1
 * ```
 */
function resizeAllAncestorGroups(
    nodeId: string,
    nodes: Node[],
    edges: Edge[],
    schema: WorkflowSchema
): Node[] {
    // Get all ancestor parent IDs
    const ancestorIds = getAncestorParentIds(nodeId, nodes);

    if (ancestorIds.length === 0) {
        return nodes; // No ancestors to resize
    }

    console.log(`🔄 Resizing ${ancestorIds.length} ancestor groups for node ${nodeId}`);

    // Sort ancestors by nesting depth (deepest first) to resize bottom-up
    const ancestorsWithDepth = ancestorIds.map(ancestorId => ({
        id: ancestorId,
        depth: getNodeNestingDepth(ancestorId, nodes)
    }));

    ancestorsWithDepth.sort((a, b) => b.depth - a.depth); // Highest depth first

    console.log('📋 Resize order (deepest first):', ancestorsWithDepth);

    let updatedNodes = [...nodes];

    // Resize each ancestor group, starting from the deepest
    for (const ancestor of ancestorsWithDepth) {
        console.log(`📦 Resizing group ${ancestor.id} at depth ${ancestor.depth}`);

        // Import the calculation functions from group-node.utils
        // These are already imported at the top, we just need to use them
        const newWidth = calculateRequiredGroupWidth(ancestor.id, updatedNodes, edges, schema);
        const newHeight = calculateRequiredGroupHeight(ancestor.id, updatedNodes, edges, schema);

        // Update this ancestor's dimensions
        updatedNodes = updatedNodes.map(node => {
            if (node.id === ancestor.id) {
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

        console.log(`✅ Resized ${ancestor.id} to ${newWidth}x${newHeight}`);
    }

    return updatedNodes;
}

/**
 * Build sequential order of nodes within a specific parent group
 * 
 * Similar to buildSequentialOrder but only considers nodes that are children of the specified parent.
 * This is used to reposition nodes within a group container.
 * 
 * @param parentId - The ID of the parent group
 * @param edges - Array of edges connecting nodes
 * @param nodes - Array of all nodes
 * @returns Array of nodes within the group in sequential order with their source connections
 * 
 * @example
 * ```ts
 * const groupOrder = buildSequentialOrderWithinGroup('parallel-1', edges, nodes);
 * // Returns sequential order of nodes where node.parentId === 'parallel-1'
 * ```
 */
function buildSequentialOrderWithinGroup(
    parentId: string,
    edges: Edge[],
    nodes: Node[]
): SequentialNodeOrder[] {
    // Filter to only nodes within this parent group
    const groupNodes = nodes.filter(node => node.parentId === parentId);
    const groupNodeIds = new Set(groupNodes.map(n => n.id));

    // Build connection mappings based on edges (only between nodes in this group)
    const targetMap = new Map<string, string[]>(); // source -> [targets]
    const sourceMap = new Map<string, string>(); // target -> source

    edges.forEach(edge => {
        // Only track connections between nodes in this group
        if (!groupNodeIds.has(edge.source) || !groupNodeIds.has(edge.target)) {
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

    // Find root nodes (nodes within group with no incoming edges from within group)
    const rootNodes = groupNodes.filter(node => !sourceMap.has(node.id));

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

    console.log(`🔍 Sequential order within group ${parentId}:`, sequentialOrder);

    return sequentialOrder;
}

/**
 * Reposition nodes within a parent group based on their sequential connections
 * 
 * This function repositions child nodes within a group container, maintaining their
 * relative positions based on edge connections. Nodes are positioned relative to
 * their source nodes within the same group.
 * 
 * @param parentId - The ID of the parent group node
 * @param nodes - Current array of all nodes
 * @param edges - Current array of edges
 * @param schema - Workflow schema with layout configuration
 * @returns Updated nodes array with repositioned children
 * 
 * @example
 * ```ts
 * const updated = repositionNodesWithinParent('parallel-1', nodes, edges, schema);
 * // All children of parallel-1 are repositioned relative to each other
 * ```
 */
function repositionNodesWithinParent(
    parentId: string,
    nodes: Node[],
    edges: Edge[],
    schema: WorkflowSchema
): Node[] {
    console.log(`📦 Repositioning nodes within parent ${parentId}`);

    // Build sequential order for nodes within this group
    const sequentialOrder = buildSequentialOrderWithinGroup(parentId, edges, nodes);

    if (sequentialOrder.length === 0) {
        console.log(`⚠️ No nodes found within parent ${parentId}`);
        return nodes;
    }

    // Create a map for quick node lookup
    const nodeMap = new Map(nodes.map(node => [node.id, { ...node }]));

    // Get group layout config for positioning root nodes
    const { paddingX, paddingY, spacingX, headerHeight } = getGroupLayoutConfig(schema);

    // Separate root nodes from connected nodes
    const rootNodes = sequentialOrder.filter(item => !item.sourceNodeId);
    const connectedNodes = sequentialOrder.filter(item => item.sourceNodeId);

    console.log(`📊 Found ${rootNodes.length} root nodes and ${connectedNodes.length} connected nodes`);

    // Position root nodes horizontally
    if (rootNodes.length > 0) {
        // Sort root nodes by their current X position to maintain relative ordering
        const sortedRootNodes = rootNodes
            .map(item => ({
                item,
                node: nodeMap.get(item.nodeId)!,
            }))
            .filter(({ node }) => node) // Filter out any missing nodes
            .sort((a, b) => a.node.position.x - b.node.position.x);

        // Position them horizontally with proper spacing
        const yPosition = headerHeight + paddingY;
        let currentX = paddingX;

        sortedRootNodes.forEach(({ item, node }, index) => {
            const newPosition = {
                x: currentX,
                y: yPosition,
            };

            console.log(`🏠 Positioning root node ${item.nodeId} (${index + 1}/${sortedRootNodes.length}) at`, newPosition);
            node.position = newPosition;

            // Calculate width for spacing to next node
            const defaultNodeSize = schema.layout?.defaultNodeSize;
            const defaultGroupSize = schema.layout?.defaultGroupSize;
            if (!defaultNodeSize || !defaultGroupSize) {
                console.warn('Missing default node or group size in schema');
                currentX += 300; // fallback spacing
                return;
            }
            const nodeDimensions = getNodeDimensionsHelper(node.type as NodeType, schema, defaultNodeSize, defaultGroupSize);
            const nodeWidth = (typeof node.style?.width === 'number' ? node.style.width : undefined)
                || node.measured?.width
                || nodeDimensions.width;

            currentX += nodeWidth + spacingX;
        });
    }

    // Position connected nodes based on their source
    connectedNodes.forEach(item => {
        const currentNode = nodeMap.get(item.nodeId);
        const sourceNode = nodeMap.get(item.sourceNodeId!);

        if (!currentNode || !sourceNode) return;

        console.log(`🔍 Positioning ${item.nodeId} relative to source ${item.sourceNodeId} within group`);

        // Calculate new position relative to source node
        const newPosition = calculateNodePosition(
            sourceNode,
            currentNode.type as NodeType,
            schema
        );

        console.log(`✅ Repositioning ${item.nodeId} within group from ${JSON.stringify(currentNode.position)} to ${JSON.stringify(newPosition)}`);
        currentNode.position = newPosition;
    });

    return Array.from(nodeMap.values());
}

/**
 * Comprehensive layout recalculation that handles both nested groups and top-level positioning
 * 
 * This function performs a complete layout recalculation in three phases:
 * 1. Bottom-up resize: If a trigger node is provided, resize all its ancestor groups
 * 2. Group-level positioning: Reposition nodes within their parent groups
 * 3. Top-level positioning: Reposition all top-level nodes based on their connections
 * 
 * This ensures that nested group structures are properly sized before positioning,
 * and that the entire workflow layout is consistent.
 * 
 * @param nodes - Current array of all nodes
 * @param edges - Current array of edges
 * @param schema - Workflow schema with layout configuration
 * @param triggerNodeId - Optional ID of the node that triggered recalculation (for ancestor resizing)
 * @returns Updated nodes array with recalculated layout
 * 
 * @example
 * ```ts
 * // Recalculate after adding a node inside a nested group
 * const updatedNodes = recalculateLayout(nodes, edges, schema, 'new-approval-1');
 * 
 * // General recalculation without specific trigger
 * const updatedNodes = recalculateLayout(nodes, edges, schema);
 * ```
 */
export function recalculateLayout(
    nodes: Node[],
    edges: Edge[],
    schema: WorkflowSchema | null,
    triggerNodeId?: string
): Node[] {
    if (!schema?.layout) return nodes;

    console.log('🔄 recalculateLayout called', { triggerNodeId });

    let updatedNodes = [...nodes];

    // Phase 1: If a trigger node is provided, resize all its ancestor groups bottom-up
    if (triggerNodeId) {
        const triggerNode = updatedNodes.find(n => n.id === triggerNodeId);
        if (triggerNode?.parentId) {
            console.log('📦 Phase 1: Resizing ancestor groups');
            updatedNodes = resizeAllAncestorGroups(triggerNodeId, updatedNodes, edges, schema);
        }
    }

    // Phase 2: Reposition nodes within their parent groups
    console.log('📦 Phase 2: Repositioning nodes within parent groups');

    // Find all unique parent IDs (groups that have children)
    const parentIds = new Set(
        updatedNodes
            .filter(n => n.parentId)
            .map(n => n.parentId!)
    );

    console.log(`Found ${parentIds.size} parent groups with children`);

    // Reposition children within each parent group
    for (const parentId of parentIds) {
        updatedNodes = repositionNodesWithinParent(parentId, updatedNodes, edges, schema);
    }

    // Phase 3: Reposition top-level nodes based on their connections
    console.log('📍 Phase 3: Repositioning top-level nodes');

    // Build sequential order (only top-level nodes)
    const sequentialOrder = buildSequentialOrder(edges, updatedNodes);

    console.log('📋 Sequential order:', sequentialOrder);

    // Create a map for quick node lookup
    const nodeMap = new Map(updatedNodes.map(node => [node.id, { ...node }]));

    // Position each node based on its source
    sequentialOrder.forEach(item => {
        const currentNode = nodeMap.get(item.nodeId);
        if (!currentNode) return;

        // Root nodes (no source) keep their current position
        if (!item.sourceNodeId) {
            console.log(`🏠 Root node ${item.nodeId} keeps position`, currentNode.position);
            return;
        }

        let sourceNode = nodeMap.get(item.sourceNodeId);
        if (!sourceNode) return;

        console.log(`🔍 Source node for ${item.nodeId}:`, {
            id: sourceNode.id,
            type: sourceNode.type,
            position: sourceNode.position,
            style: sourceNode.style,
            measured: sourceNode.measured,
            parentId: sourceNode.parentId
        });

        // If source node has a parent, use the parent for positioning
        // This ensures we position below the entire group, not just the child
        if (sourceNode.parentId) {
            const parentNode = nodeMap.get(sourceNode.parentId);
            if (parentNode) {
                console.log(`📦 Using parent ${sourceNode.parentId} for positioning ${item.nodeId}`);
                sourceNode = parentNode;
            }
        }

        // Calculate new position
        const newPosition = calculateNodePosition(
            sourceNode,
            currentNode.type as NodeType,
            schema
        );

        console.log(`✅ Repositioning ${item.nodeId} from ${JSON.stringify(currentNode.position)} to ${JSON.stringify(newPosition)}`);
        currentNode.position = newPosition;
    });

    return Array.from(nodeMap.values());
}

/**
 * Get filtered node types based on allowed and blocked node types
 * 
 * Logic:
 * 1. If allowedNodeTypes is undefined → start with all node types
 * 2. If allowedNodeTypes is defined → start with only those types
 * 3. If blockedNodeTypes is defined → filter them out from the result
 * 
 * Note: This function handles allowedNodeTypes and blockedNodeTypes filtering.
 * Additional filtering (like ignoreInCatalogue) should be done at the component level
 * where schema access is available.
 * 
 * @param allowedNodeTypes - Optional array of allowed node types
 * @param blockedNodeTypes - Optional array of blocked node types
 * @param allNodeTypes - All available node types from schema
 * @returns Filtered array of node types
 * 
 * @example
 * ```ts
 * // No restrictions - returns all types
 * getFilteredNodeTypes(undefined, undefined, ['approval', 'end', 'start']);
 * // ['approval', 'end', 'start']
 * 
 * // Only allowed types
 * getFilteredNodeTypes(['approval', 'end'], undefined, ['approval', 'end', 'start']);
 * // ['approval', 'end']
 * 
 * // All types except blocked
 * getFilteredNodeTypes(undefined, ['start'], ['approval', 'end', 'start']);
 * // ['approval', 'end']
 * 
 * // Allowed types with some blocked
 * getFilteredNodeTypes(['approval', 'end', 'start'], ['start'], ['approval', 'end', 'start']);
 * // ['approval', 'end']
 * ```
 */
export function getFilteredNodeTypes(
    allowedNodeTypes: NodeType[] | undefined,
    blockedNodeTypes: NodeType[] | undefined,
    allNodeTypes: NodeType[]
): NodeType[] {
    // Start with allowed types, or all types if no allowedNodeTypes specified
    let filteredTypes = allowedNodeTypes ?? allNodeTypes;

    // Filter out blocked types if specified
    if (blockedNodeTypes && blockedNodeTypes.length > 0) {
        filteredTypes = filteredTypes.filter(
            nodeType => !blockedNodeTypes.includes(nodeType)
        );
    }

    return filteredTypes;
}

