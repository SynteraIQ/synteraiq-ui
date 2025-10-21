import { ReactNode } from 'react';

/**
 * Props for the NodeConfigDialog component
 */
export interface NodeConfigDialogProps {
  /** Whether the dialog is open */
  open: boolean;

  /** Callback to change the open state */
  onOpenChange: (open: boolean) => void;

  /** Title of the dialog */
  title: string;

  /** Optional description */
  description?: string;

  /** The content to render inside the dialog (e.g., a form component) */
  content: ReactNode;
}
