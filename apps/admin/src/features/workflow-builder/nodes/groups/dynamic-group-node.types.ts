import { Node, NodeProps } from '@xyflow/react';

/**
 * Data stored in the DynamicGroupNode
 */
export interface DynamicGroupNodeData extends Record<string, unknown> {
  /**
   * The label/title of the group
   */
  label: string;
}

/**
 * Type definition for the GroupNode
 */
export type GroupNode = Node<DynamicGroupNodeData, 'group'>;

/**
 * Props for the DynamicGroupNode component
 */
export type DynamicGroupNodeProps = NodeProps<GroupNode>;
