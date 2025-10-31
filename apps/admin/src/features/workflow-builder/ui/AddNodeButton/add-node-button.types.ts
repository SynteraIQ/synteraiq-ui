import { NodeType } from '../../model/workflow-schema.types';

/**
 * Props for the AddNodeButton component
 */
export interface AddNodeButtonProps {
    /** Node types that are allowed to be created */
    allowedNodeTypes?: NodeType[];

    /** Node types that are blocked from being created */
    blockedNodeTypes?: NodeType[];

    /** Callback when a node type is selected from the catalogue */
    onNodeSelect: (nodeType: NodeType) => void;

    /** Whether to close the palette after selecting a node (default: false) */
    closeOnSelect?: boolean;

    /** Node categories that are blocked from being shown in the palette */
    blockedNodeCategories?: string[];
}

