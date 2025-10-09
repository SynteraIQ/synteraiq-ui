import { Node, NodeProps } from '@xyflow/react';

/**
 * Data stored in the AutoApprovalNode
 */
export interface AutoApprovalNodeData {
    /**
     * The label/title of the auto approval node
     */
    label: string;

    /**
     * The amount threshold for auto approval
     */
    amount: number;
}

/**
 * Type definition for the AutoApprovalNode
 */
export type AutoApprovalNode = Node<AutoApprovalNodeData, 'autoApproval'>;

/**
 * Props for the AutoApprovalNode component
 */
export type AutoApprovalNodeProps = NodeProps<AutoApprovalNode>;
