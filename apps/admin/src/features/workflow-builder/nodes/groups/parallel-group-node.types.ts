import { Node, NodeProps } from '@xyflow/react';

/**
 * Data stored in the ParallelGroupNode
 */
export interface ParallelGroupNodeData {
  /**
   * The label/title of the parallel group
   */
  label: string;
}

/**
 * Type definition for the ParallelGroupNode
 */
export type ParallelGroupNode = Node<ParallelGroupNodeData, 'parallel'>;

/**
 * Props for the ParallelGroupNode component
 */
export type ParallelGroupNodeProps = NodeProps<ParallelGroupNode>;
