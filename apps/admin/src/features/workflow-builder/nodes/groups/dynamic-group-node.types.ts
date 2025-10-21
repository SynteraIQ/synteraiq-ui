import { Node, NodeProps } from '@xyflow/react';

/**
 * Data stored in the DynamicGroupNode (both parallel and sequential)
 */
export interface DynamicGroupNodeData extends Record<string, unknown> {
  /**
   * The label/title of the group
   */
  label: string;
}

/**
 * Type definition for the ParallelGroupNode
 */
export type ParallelGroupNode = Node<DynamicGroupNodeData, 'parallel'>;

/**
 * Type definition for the SequentialGroupNode
 */
export type SequentialGroupNode = Node<DynamicGroupNodeData, 'sequential'>;

/**
 * Union type for any DynamicGroupNode (parallel or sequential)
 */
export type DynamicGroupNodeType = ParallelGroupNode | SequentialGroupNode;

/**
 * Props for the DynamicGroupNode component
 */
export type DynamicGroupNodeProps = NodeProps<DynamicGroupNodeType>;
