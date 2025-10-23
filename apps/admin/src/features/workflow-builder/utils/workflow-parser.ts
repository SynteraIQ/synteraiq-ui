import { Node, Edge } from '@xyflow/react';
import { WorkflowNode, WorkflowStep, ConditionalNext, ParsedWorkflow } from './workflow-parser.types';

/**
 * Extracts minimal node data from ReactFlow Node
 * @param node - ReactFlow node
 * @returns Minimal workflow node with id, type, and data
 */
function extractNodeData(node: Node): WorkflowNode {
  return {
    id: node.id,
    type: node.type,
    data: node.data,
  };
}

/**
 * Orders children within a group based on internal edges
 * @param children - Child nodes within the group
 * @param edges - All edges (filtered for internal edges)
 * @returns Ordered array of child nodes
 */
function orderChildrenByEdges(children: Node[], edges: Edge[]): WorkflowNode[] {
  // Get only edges between children of this parent
  const childIds = new Set(children.map(c => c.id));
  const internalEdges = edges.filter(
    e => childIds.has(e.source) && childIds.has(e.target)
  );

  // Build adjacency map for internal edges
  const adjacency = new Map<string, string[]>();
  const inDegree = new Map<string, number>();

  // Initialize
  for (const child of children) {
    adjacency.set(child.id, []);
    inDegree.set(child.id, 0);
  }

  // Build graph
  for (const edge of internalEdges) {
    adjacency.get(edge.source)!.push(edge.target);
    inDegree.set(edge.target, (inDegree.get(edge.target) || 0) + 1);
  }

  // Topological sort (Kahn's algorithm)
  const queue: string[] = [];
  const ordered: string[] = [];

  // Find nodes with no incoming edges (starting nodes)
  for (const [id, degree] of inDegree) {
    if (degree === 0) {
      queue.push(id);
    }
  }

  // Process queue
  while (queue.length > 0) {
    const current = queue.shift()!;
    ordered.push(current);

    for (const neighbor of adjacency.get(current) || []) {
      const newDegree = (inDegree.get(neighbor) || 0) - 1;
      inDegree.set(neighbor, newDegree);

      if (newDegree === 0) {
        queue.push(neighbor);
      }
    }
  }

  // If ordered length < children length, some nodes weren't connected
  // Add remaining nodes at the end
  const orderedSet = new Set(ordered);
  for (const child of children) {
    if (!orderedSet.has(child.id)) {
      ordered.push(child.id);
    }
  }

  // Map ordered IDs back to WorkflowNode objects
  const nodeMap = new Map(children.map(c => [c.id, c]));
  return ordered
    .map(id => nodeMap.get(id))
    .filter((c): c is Node => c !== undefined)
    .map(extractNodeData);
}

/**
 * Parses workflow nodes and edges into a linked list structure
 *
 * Algorithm:
 * 1. Build lookup maps for nodes and their relationships
 * 2. For each top-level node (not a child):
 *    - Create a WorkflowStep
 *    - Determine next step(s) from outgoing edges
 *    - If multiple outgoing edges, create conditional branches
 *    - If single edge, use simple string reference
 *    - If no edges, set next to null (end node)
 * 3. For group nodes, include ordered children
 * 4. Return flat array of steps (linked list)
 *
 * @param nodes - Array of ReactFlow nodes
 * @param edges - Array of ReactFlow edges
 * @returns Parsed workflow structure with linked list of steps
 */
export function parseWorkflow(nodes: Node[], edges: Edge[]): ParsedWorkflow {
  // Build lookup maps
  const nodeMap = new Map<string, Node>();
  const childrenByParent = new Map<string, Node[]>();

  for (const node of nodes) {
    nodeMap.set(node.id, node);
  }

  // Identify parent-child relationships
  for (const node of nodes) {
    if (node.parentId) {
      if (!childrenByParent.has(node.parentId)) {
        childrenByParent.set(node.parentId, []);
      }
      childrenByParent.get(node.parentId)!.push(node);
    }
  }

  // Build edge map: source -> array of edges
  const edgesBySource = new Map<string, Edge[]>();
  for (const edge of edges) {
    if (!edgesBySource.has(edge.source)) {
      edgesBySource.set(edge.source, []);
    }
    edgesBySource.get(edge.source)!.push(edge);
  }

  // Get all top-level nodes (not children of groups)
  const topLevelNodes = Array.from(nodeMap.values()).filter(
    n => !n.parentId
  );

  // Build workflow steps
  const steps: WorkflowStep[] = [];

  for (const node of topLevelNodes) {
    const step: WorkflowStep = {
      node: extractNodeData(node),
      next: null,
    };

    // If this is a group node, add ordered children
    if (node.type === 'sequential' || node.type === 'parallel') {
      const children = childrenByParent.get(node.id) || [];

      // Debug logging
      if (process.env.NODE_ENV === 'development') {
        console.log(`[WorkflowParser] Processing ${node.type} node:`, {
          id: node.id,
          childrenCount: children.length,
          childrenIds: children.map(c => c.id),
        });
      }

      // Sequential: order children by internal edges
      if (node.type === 'sequential' && children.length > 0) {
        step.children = orderChildrenByEdges(children, edges);
      }

      // Parallel: include all children without ordering
      if (node.type === 'parallel' && children.length > 0) {
        step.children = children.map(extractNodeData);
      }
    }

    // Determine next step(s)
    const outgoingEdges = edgesBySource.get(node.id) || [];

    if (outgoingEdges.length === 0) {
      // No outgoing edges - end node
      step.next = null;
    } else if (outgoingEdges.length === 1) {
      // Single outgoing edge
      const edge = outgoingEdges[0];

      // If edge has a label, treat it as a conditional (even if only one option)
      if (edge.label) {
        step.next = [{
          condition: String(edge.label),
          target: edge.target,
        }];
      } else {
        // Simple next reference
        step.next = edge.target;
      }
    } else {
      // Multiple outgoing edges - conditional branches
      const conditionalBranches: ConditionalNext[] = outgoingEdges.map(edge => ({
        condition: edge.label ? String(edge.label) : 'default',
        target: edge.target,
      }));
      step.next = conditionalBranches;
    }

    steps.push(step);
  }

  // Calculate metadata
  const groupedNodesCount = Array.from(childrenByParent.values())
    .reduce((sum, children) => sum + children.length, 0);
  const orphanNodes = topLevelNodes.filter(
    n => n.type !== 'sequential' && n.type !== 'parallel'
  );

  return {
    steps,
    metadata: {
      totalNodes: nodes.length,
      groupedNodes: groupedNodesCount,
      orphanNodes: orphanNodes.length,
      parsedAt: new Date().toISOString(),
    },
  };
}
