import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@synteraiq/design-system';
import { NodeConfigDialogProps } from './node-config-dialog.types';

/**
 * NodeConfigDialog - A reusable dialog for node configuration
 *
 * Features:
 * - Accepts custom content (forms) to render
 * - Consistent styling across all node types
 * - Responsive layout
 * - Schema-driven configuration UI
 *
 * @example
 * ```tsx
 * <NodeConfigDialog
 *   open={isOpen}
 *   onOpenChange={setIsOpen}
 *   title="Configure Approval Node"
 *   description="Set the approver and other options"
 *   content={<ApprovalConfigForm {...formProps} />}
 * />
 * ```
 */
export function NodeConfigDialog({
  open,
  onOpenChange,
  title,
  description,
  content,
}: NodeConfigDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] max-h-[85vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && (
            <DialogDescription>{description}</DialogDescription>
          )}
        </DialogHeader>

        {/* Scrollable content area */}
        <div className="flex-1 overflow-y-auto px-1">
          {content}
        </div>
      </DialogContent>
    </Dialog>
  );
}
