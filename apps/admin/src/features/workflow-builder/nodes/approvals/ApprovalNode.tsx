import { memo, useCallback, useState } from 'react';
import { useReactFlow } from '@xyflow/react';
import { cn } from '@synteraiq/design-system';
import { UserCheck } from 'lucide-react';
import { ApprovalNodeProps } from './approval-node.types';
import { User } from '@synteraiq/compliance-iq';
import { useWorkflowSchemaStore } from '../../model/use-workflow-schema-store';
import { SchemaHandle } from '../../ui/SchemaHandle/SchemaHandle';
import { useNodeDimensions } from '../../hooks/use-node-dimensions';
import { NodeConfigDialog } from '../../ui/NodeConfigDialog/NodeConfigDialog';
import { ApprovalConfigForm } from './ApprovalConfigForm';

/**
 * ApprovalNode - A custom React Flow node for selecting an approver
 *
 * Features:
 * - Configurable via dialog
 * - Editable label/title
 * - User selection
 * - Has input (target) and output (source) handles for connections (schema-driven)
 * - Stores selected user in node data
 * - Uses schema-driven handles from workflow schema store
 */
export const ApprovalNode = memo(({ data, id }: ApprovalNodeProps) => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const { setNodes } = useReactFlow();
  const handles = useWorkflowSchemaStore(state => state.getHandlesForNode('approval'));
  const dimensionClasses = useNodeDimensions('approval', id);

  /**
   * Handle form save from the config dialog
   */
  const handleSave = useCallback((formData: { label: string; selectedUser?: User }) => {
    setNodes((nds) =>
      nds.map((n) =>
        n.id === id
          ? { ...n, data: { ...n.data, label: formData.label, selectedUser: formData.selectedUser } }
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
          "bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30",
          "border-2 border-blue-500/50 rounded-lg shadow-sm hover:shadow-md transition-all cursor-pointer",
          "hover:border-blue-500",
          dimensionClasses
        )}
        onClick={() => setDialogOpen(true)}
      >
        {/* Node content */}
        <div className="p-3 h-full flex flex-col justify-center">
          {/* Header with icon and label */}
          <div className="flex items-center gap-2 mb-2">
            <div className="bg-blue-500 rounded-full p-1.5 flex-shrink-0">
              <UserCheck className="h-3.5 w-3.5 text-white" />
            </div>
            <h3 className="text-sm font-semibold text-blue-900 dark:text-blue-100 line-clamp-1">
              {data.label}
            </h3>
          </div>

          {/* User info */}
          {data.selectedUser ? (
            <div className="text-xs space-y-0.5 pl-7">
              <div className="font-medium text-blue-800 dark:text-blue-200 line-clamp-1">
                {data.selectedUser.full_name}
              </div>
              <div className="text-blue-600 dark:text-blue-400 line-clamp-1">
                {data.selectedUser.email}
              </div>
            </div>
          ) : (
            <div className="text-xs text-blue-600/70 dark:text-blue-400/70 pl-7 italic">
              Click to configure
            </div>
          )}
        </div>

        {/* Schema-driven handles with better styling */}
        {handles.map(handle => (
          <SchemaHandle
            key={handle.id}
            handleSchema={handle}
            className="!bg-blue-500 !border-blue-600 hover:!bg-blue-600 transition-colors"
          />
        ))}
      </div>

      {/* Config Dialog */}
      <NodeConfigDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="Configure Approval Node"
        description="Set the approver and customize the node"
        content={
          <ApprovalConfigForm
            label={data.label}
            selectedUser={data.selectedUser}
            nodeId={id}
            onSave={handleSave}
            onCancel={handleCancel}
          />
        }
      />
    </>
  );
});

ApprovalNode.displayName = 'ApprovalNode';
