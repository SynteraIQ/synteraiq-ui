import { memo, useCallback, useState } from 'react';
import { useReactFlow } from '@xyflow/react';
import { cn, formatCurrency } from '@synteraiq/design-system';
import { GitBranch, IndianRupee } from 'lucide-react';
import { AutoApprovalNodeProps } from './auto-approval-node.types';
import { useWorkflowSchemaStore } from '../../model/use-workflow-schema-store';
import { SchemaHandle } from '../../ui/SchemaHandle/SchemaHandle';
import { useNodeDimensions } from '../../hooks/use-node-dimensions';
import { NodeConfigDialog } from '../../ui/NodeConfigDialog/NodeConfigDialog';
import { AutoApprovalConfigForm } from './AutoApprovalConfigForm';

/**
 * AutoApprovalNode - A conditional approval node based on amount threshold
 *
 * Features:
 * - Configurable via dialog
 * - Editable amount threshold
 * - Both source and target handles (schema-driven)
 * - Orange/amber styling for conditional nodes
 * - Shows current amount threshold in view mode
 * - Conditional logic display
 * - Uses schema-driven handles from workflow schema store
 */
export const AutoApprovalNode = memo(({ data, id }: AutoApprovalNodeProps) => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const { setNodes } = useReactFlow();
  const handles = useWorkflowSchemaStore(state => state.getHandlesForNode('autoApproval'));
  const dimensionClasses = useNodeDimensions('autoApproval', id);

  /**
   * Handle form save from the config dialog
   */
  const handleSave = useCallback((formData: { label: string; amount: number }) => {
    setNodes((nds) =>
      nds.map((n) =>
        n.id === id
          ? { ...n, data: { ...n.data, label: formData.label, amount: formData.amount } }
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
          "bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-950/30 dark:to-amber-950/30",
          "border-2 border-orange-500/50 rounded-lg shadow-sm hover:shadow-md transition-all cursor-pointer",
          "hover:border-orange-500",
          dimensionClasses
        )}
        onClick={() => setDialogOpen(true)}
      >
        {/* Node content */}
        <div className="p-3 h-full flex flex-col justify-center">
          {/* Header with icon and label */}
          <div className="flex items-center gap-2 mb-2">
            <div className="bg-orange-500 rounded-full p-1.5 flex-shrink-0">
              <GitBranch className="h-3.5 w-3.5 text-white" />
            </div>
            <h3 className="text-sm font-semibold text-orange-900 dark:text-orange-100 line-clamp-1">
              {data.label}
            </h3>
          </div>

          {/* Threshold info */}
          <div className="text-xs space-y-1 pl-7">
            <div className="flex items-center gap-1 text-orange-800 dark:text-orange-200">
              <IndianRupee className="h-3 w-3 flex-shrink-0" />
              <span className="font-medium">
                ₹{formatCurrency(data.amount ?? 0, { useShortForm: false, decimals: 0 })}
              </span>
            </div>
            <div className="text-orange-600 dark:text-orange-400 text-xs">
              Auto-approve if amount ≤ threshold
            </div>
          </div>
        </div>

        {/* Schema-driven handles with beautiful styling */}
        {handles.map(handle => (
          <SchemaHandle
            key={handle.id}
            handleSchema={handle}
            className="!bg-orange-500 !border-orange-600 hover:!bg-orange-600 transition-colors"
          />
        ))}
      </div>

      {/* Config Dialog */}
      <NodeConfigDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="Configure Auto Approval"
        description="Set the amount threshold for automatic approval"
        content={
          <AutoApprovalConfigForm
            label={data.label}
            amount={data.amount ?? 0}
            nodeId={id}
            onSave={handleSave}
            onCancel={handleCancel}
          />
        }
      />
    </>
  );
});

AutoApprovalNode.displayName = 'AutoApprovalNode';
