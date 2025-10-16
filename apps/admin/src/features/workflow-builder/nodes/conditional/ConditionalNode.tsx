import { memo, useCallback, useState } from 'react';
import { useReactFlow } from '@xyflow/react';
import { cn } from '@synteraiq/design-system';
import { Split } from 'lucide-react';
import { ConditionalNodeProps, OPERATOR_LABELS, ConditionalNodeData } from './conditional-node.types';
import { useWorkflowSchemaStore } from '../../model/use-workflow-schema-store';
import { SchemaHandle } from '../../ui/SchemaHandle/SchemaHandle';
import { useNodeDimensions } from '../../hooks/use-node-dimensions';
import { NodeConfigDialog } from '../../ui/NodeConfigDialog/NodeConfigDialog';
import { ConditionalConfigForm } from './ConditionalConfigForm';

/**
 * ConditionalNode - A node for conditional branching logic
 *
 * Features:
 * - Configurable via dialog
 * - Dynamic field and value evaluation
 * - Multiple comparison operators
 * - Green/emerald styling for conditional nodes
 * - Shows condition summary
 * - Uses schema-driven handles from workflow schema store
 */
export const ConditionalNode = memo(({ data, id }: ConditionalNodeProps) => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const { setNodes } = useReactFlow();
  const handles = useWorkflowSchemaStore(state => state.getHandlesForNode('conditional'));
  const dimensionClasses = useNodeDimensions('conditional', id);

  /**
   * Handle form save from the config dialog
   */
  const handleSave = useCallback((formData: Omit<ConditionalNodeData, 'description'> & { description?: string }) => {
    setNodes((nds) =>
      nds.map((n) =>
        n.id === id
          ? { ...n, data: { ...n.data, ...formData } }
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

  /**
   * Format the condition for display
   */
  const conditionSummary = data.field && data.operator
    ? `${data.field} ${OPERATOR_LABELS[data.operator]} ${data.value}`
    : 'Not configured';

  return (
    <>
      <div
        className={cn(
          "bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/30 dark:to-emerald-950/30",
          "border-2 border-green-500/50 rounded-lg shadow-sm hover:shadow-md transition-all cursor-pointer",
          "hover:border-green-500",
          dimensionClasses
        )}
        onClick={() => setDialogOpen(true)}
      >
        {/* Node content */}
        <div className="p-3 h-full flex flex-col justify-center">
          {/* Header with icon and label */}
          <div className="flex items-center gap-2 mb-2">
            <div className="bg-green-500 rounded-full p-1.5 flex-shrink-0">
              <Split className="h-3.5 w-3.5 text-white" />
            </div>
            <h3 className="text-sm font-semibold text-green-900 dark:text-green-100 line-clamp-1">
              {data.label}
            </h3>
          </div>

          {/* Condition info */}
          {data.field && data.operator ? (
            <div className="text-xs space-y-1 pl-7">
              <div className="font-mono text-green-800 dark:text-green-200 line-clamp-1">
                {conditionSummary}
              </div>
              {data.description && (
                <div className="text-green-600 dark:text-green-400 line-clamp-2 italic">
                  {data.description}
                </div>
              )}
            </div>
          ) : (
            <div className="text-xs text-green-600/70 dark:text-green-400/70 pl-7 italic">
              Click to configure
            </div>
          )}
        </div>

        {/* Schema-driven handles with beautiful styling */}
        {handles.map(handle => (
          <SchemaHandle
            key={handle.id}
            handleSchema={handle}
            className="!bg-green-500 !border-green-600 hover:!bg-green-600 transition-colors"
          />
        ))}
      </div>

      {/* Config Dialog */}
      <NodeConfigDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="Configure Conditional"
        description="Set the condition for branching logic"
        content={
          <ConditionalConfigForm
            label={data.label}
            field={data.field}
            operator={data.operator}
            value={data.value}
            description={data.description}
            nodeId={id}
            onSave={handleSave}
            onCancel={handleCancel}
          />
        }
      />
    </>
  );
});

ConditionalNode.displayName = 'ConditionalNode';
