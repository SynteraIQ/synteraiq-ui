import { NodeType } from '../../model/workflow-schema.types';

export interface NodeCatalogueProps {
    allowedNodeTypes?: NodeType[];
    onNodeSelect: (nodeType: NodeType) => void;
    children: React.ReactNode; // Trigger button
}

