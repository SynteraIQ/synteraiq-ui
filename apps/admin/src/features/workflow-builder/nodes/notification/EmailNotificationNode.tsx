import { memo, useCallback, useState } from 'react';
import { useReactFlow } from '@xyflow/react';
import { cn } from '@synteraiq/design-system';
import { Mail } from 'lucide-react';
import { EmailNotificationNodeProps } from './email-notification-node.types';
import { useWorkflowSchemaStore } from '../../model/use-workflow-schema-store';
import { SchemaHandle } from '../../ui/SchemaHandle/SchemaHandle';
import { useNodeDimensions } from '../../hooks/use-node-dimensions';
import { NodeConfigDialog } from '../../ui/NodeConfigDialog/NodeConfigDialog';
import { EmailNotificationConfigForm } from './EmailNotificationConfigForm';

/**
 * EmailNotificationNode - A node for sending email notifications
 *
 * Features:
 * - Configurable via dialog
 * - Editable recipient and message fields
 * - Both source and target handles (schema-driven)
 * - Purple/pink styling for notification nodes
 * - Shows notification details in view mode
 * - Uses schema-driven handles from workflow schema store
 */
export const EmailNotificationNode = memo(({ data, id }: EmailNotificationNodeProps) => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const { setNodes } = useReactFlow();
  const handles = useWorkflowSchemaStore(state => state.getHandlesForNode('emailNotification'));
  const dimensionClasses = useNodeDimensions('emailNotification', id);

  /**
   * Handle form save from the config dialog
   */
  const handleSave = useCallback((formData: { label: string; recipient: string; message: string }) => {
    setNodes((nds) =>
      nds.map((n) =>
        n.id === id
          ? { ...n, data: { ...n.data, label: formData.label, recipient: formData.recipient, message: formData.message } }
          : n
      )
    );
    setDialogOpen(false);
  }, [id, setNodes]);

  /**
   * Handle form cancel
   */
  const handleCancel = useCallback(() => {
    setDialogOpen(false);
  }, []);

  return (
    <>
      <div
        className={cn(
          "bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950/30 dark:to-pink-950/30",
          "border-2 border-purple-500/50 rounded-lg shadow-sm hover:shadow-md transition-all cursor-pointer",
          "hover:border-purple-500",
          dimensionClasses
        )}
        onClick={() => setDialogOpen(true)}
      >
        {/* Node content */}
        <div className="p-3 h-full flex flex-col justify-center">
          {/* Header with icon and label */}
          <div className="flex items-center gap-2 mb-2">
            <div className="bg-purple-500 rounded-full p-1.5 flex-shrink-0">
              <Mail className="h-3.5 w-3.5 text-white" />
            </div>
            <h3 className="text-sm font-semibold text-purple-900 dark:text-purple-100 line-clamp-1">
              {data.label}
            </h3>
          </div>

          {/* Email info */}
          {data.recipient || data.message ? (
            <div className="text-xs space-y-1 pl-7">
              {data.recipient && (
                <div className="text-purple-800 dark:text-purple-200 line-clamp-1">
                  <span className="font-medium">To:</span> {data.recipient}
                </div>
              )}
              {data.message && (
                <div className="text-purple-600 dark:text-purple-400 line-clamp-2">
                  {data.message}
                </div>
              )}
            </div>
          ) : (
            <div className="text-xs text-purple-600/70 dark:text-purple-400/70 pl-7 italic">
              Click to configure
            </div>
          )}
        </div>

        {/* Schema-driven handles with beautiful styling */}
        {handles.map(handle => (
          <SchemaHandle
            key={handle.id}
            handleSchema={handle}
            className="!bg-purple-500 !border-purple-600 hover:!bg-purple-600 transition-colors"
          />
        ))}
      </div>

      {/* Config Dialog */}
      <NodeConfigDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="Configure Email Notification"
        description="Set the recipient and message for the email notification"
        content={
          <EmailNotificationConfigForm
            label={data.label}
            recipient={data.recipient}
            message={data.message}
            nodeId={id}
            onSave={handleSave}
            onCancel={handleCancel}
          />
        }
      />
    </>
  );
});

EmailNotificationNode.displayName = 'EmailNotificationNode';
