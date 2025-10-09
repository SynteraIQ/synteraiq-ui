import { Node, NodeProps } from '@xyflow/react';

/**
 * Data stored in the EndNode
 */
export interface EndNodeData {
    /**
     * The label/title of the end node
     */
    label: string;
}

/**
 * Type definition for the EndNode
 */
export type EndNode = Node<EndNodeData, 'end'>;

/**
 * Props for the EndNode component
 */
export type EndNodeProps = NodeProps<EndNode>;
