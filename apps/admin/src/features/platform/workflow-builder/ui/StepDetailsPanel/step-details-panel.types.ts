import { Node } from '@xyflow/react';

/**
 * Props for the StepDetailsPanel component
 */
export interface StepDetailsPanelProps {
    /** The currently selected node to configure */
    selectedNode: Node | null;

    /** Whether the panel is open */
    isOpen: boolean;

    /** Callback when the panel should close */
    onClose: () => void;
}
