import { Node, NodeProps } from '@xyflow/react';

/**
 * Data stored in the SequentialGroupNode
 */
export interface SequentialGroupNodeData {
  /**
   * The label/title of the sequential group
   */
  label: string;
}

/**
 * Type definition for the SequentialGroupNode
 */
export type SequentialGroupNode = Node<SequentialGroupNodeData, 'sequential'>;

/**
 * Props for the SequentialGroupNode component
 */
export type SequentialGroupNodeProps = NodeProps<SequentialGroupNode>;
