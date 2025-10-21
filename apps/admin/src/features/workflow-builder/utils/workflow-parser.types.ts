/**
 * Minimal node structure extracted from ReactFlow Node
 * Contains only essential workflow data
 */
export interface WorkflowNode {
  /** Unique identifier for the node */
  id: string;
  /** Node type (approval, sequential, parallel, etc.) */
  type?: string;
  /** Custom node data */
  data: Record<string, unknown>;
}

/**
 * Conditional branch to next step
 * Used when a node has multiple outgoing edges with conditions
 */
export interface ConditionalNext {
  /** Condition label (e.g., "yes", "no", "approved", "rejected") */
  condition: string;
  /** Target step ID */
  target: string;
}

/**
 * A step in the workflow execution (linked list node)
 * Each step points to its next step(s)
 */
export interface WorkflowStep {
  /** The node information */
  node: WorkflowNode;
  /** For group nodes (sequential/parallel): ordered children */
  children?: WorkflowNode[];
  /** Next step(s) - can be a single ID, array of conditional branches, or null for end */
  next: string | ConditionalNext[] | null;
}

/**
 * Complete parsed workflow structure
 */
export interface ParsedWorkflow {
  /** Array of workflow steps (linked list structure) */
  steps: WorkflowStep[];
  /** Metadata about the workflow */
  metadata: {
    totalNodes: number;
    groupedNodes: number;
    orphanNodes: number;
    parsedAt: string;
  };
}
