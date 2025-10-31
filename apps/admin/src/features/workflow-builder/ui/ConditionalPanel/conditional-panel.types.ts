import { Node } from '@xyflow/react';

/**
 * Props for the ConditionalPanel component
 */
export interface ConditionalPanelProps {
    /** The node ID for which to configure conditionals */
    nodeId: string | null;
    
    /** Whether the panel is open */
    isOpen: boolean;
    
    /** Callback to close the panel */
    onClose: () => void;
}

