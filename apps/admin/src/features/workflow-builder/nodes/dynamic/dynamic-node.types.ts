import { Node } from '@xyflow/react';
import { NodeType } from '../../model/workflow-schema.types';

/**
 * Data structure for the Dynamic node
 * 
 * The DynamicNode requires nodeType to determine which schema to use
 * All other fields are dynamic and defined by the node's dataSchema
 */
export interface DynamicNodeData {
    /** Node type to determine which schema configuration to use */
    nodeType: NodeType;

    /** The label displayed in the node header */
    label: string;

    /** Additional dynamic fields defined by the node's dataSchema */
    [key: string]: unknown;
}

/**
 * Props passed to the DynamicNode component
 */
export type DynamicNodeProps = {
    /** Node data containing all field values */
    data: DynamicNodeData;

    /** Unique node ID */
    id: string;

    /** Whether the node is currently selected */
    selected?: boolean;
};

/**
 * Complete Dynamic node type for React Flow
 */
export type DynamicNode = Node<DynamicNodeData, 'dynamic'>;

