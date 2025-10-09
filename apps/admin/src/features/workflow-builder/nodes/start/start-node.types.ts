import { Node, NodeProps } from '@xyflow/react';

/**
 * Data stored in the StartNode
 */
export interface StartNodeData {
    /**
     * The label/title of the start node
     */
    label: string;
}

/**
 * Type definition for the StartNode
 */
export type StartNode = Node<StartNodeData, 'start'>;

/**
 * Props for the StartNode component
 */
export type StartNodeProps = NodeProps<StartNode>;
