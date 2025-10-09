import { Node, Edge } from '@xyflow/react';

/**
 * Props for the OutputDialog component
 */
export interface OutputDialogProps {
  /**
   * Whether the dialog is open
   */
  open: boolean;
  /**
   * Callback when the dialog open state changes
   */
  onOpenChange: (open: boolean) => void;
  /**
   * The nodes to display in JSON format
   */
  nodes: Node[];
  /**
   * The edges to display in JSON format
   */
  edges: Edge[];
}
