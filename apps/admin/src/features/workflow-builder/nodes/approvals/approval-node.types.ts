import { Node, NodeProps } from '@xyflow/react';
import { User } from '@synteraiq/compliance-iq';

/**
 * Data stored in the ApprovalNode
 */
export interface ApprovalNodeData extends Record<string, unknown> {
  /**
   * The label/title of the approval node
   */
  label: string;
  /**
   * The selected user for approval
   */
  selectedUser?: User;
  /**
   * Whether the approval node is valid
   * An approval node is only valid if it's inside a sequential or parallel group
   */
  isValid?: boolean;
}

/**
 * Type definition for the ApprovalNode
 */
export type ApprovalNode = Node<ApprovalNodeData, 'approval'>;

/**
 * Props for the ApprovalNode component
 */
export type ApprovalNodeProps = NodeProps<ApprovalNode>;
