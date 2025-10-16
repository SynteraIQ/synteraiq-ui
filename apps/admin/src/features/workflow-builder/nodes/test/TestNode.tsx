import { memo, useCallback, useState } from 'react';
import { useReactFlow } from '@xyflow/react';
import { cn } from '@synteraiq/design-system';
import { TestTube } from 'lucide-react';
import { TestNodeProps } from './test-node.types';
import { useWorkflowSchemaStore } from '../../model/use-workflow-schema-store';
import { SchemaHandle } from '../../ui/SchemaHandle/SchemaHandle';
import { useNodeDimensions } from '../../hooks/use-node-dimensions';
import { NodeConfigDialog } from '../../ui/NodeConfigDialog/NodeConfigDialog';
import { DynamicForm } from '../../ui/DynamicForm/DynamicForm';

/**
 * TestNode - A demonstration node using the dynamic form system
 *
 * Features:
 * - Schema-driven configuration via DynamicForm
 * - Displays multiple field types: string, number, boolean, email
 * - Validates input using custom validation rules
 * - Shows configured values in the node UI
 */
export const TestNode = memo(({ data, id }: TestNodeProps) => {
    const [dialogOpen, setDialogOpen] = useState(false);
    const { setNodes } = useReactFlow();
    const handles = useWorkflowSchemaStore(state => state.getHandlesForNode('test'));
    const dataSchema = useWorkflowSchemaStore(state => state.getConfigDataSchema('test'));
    const dimensionClasses = useNodeDimensions('test', id);

    /**
     * Handle form save from the dynamic form
     */
    const handleSave = useCallback((formData: Record<string, unknown>) => {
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
                            <TestTube className="h-3.5 w-3.5 text-white" />
                        </div>
                        <h3 className="text-sm font-semibold text-purple-900 dark:text-purple-100 line-clamp-1">
                            {data.label}
                        </h3>
                    </div>

                    {/* Field values display */}
                    <div className="text-xs space-y-1 pl-7">
                        {data.description && (
                            <div className="text-purple-600 dark:text-purple-400 line-clamp-2 italic">
                                {data.description}
                            </div>
                        )}

                        <div className="flex items-center gap-2">
                            <span className="font-medium text-purple-800 dark:text-purple-200">
                                Priority:
                            </span>
                            <span className="text-purple-600 dark:text-purple-400">
                                {data.priority}
                            </span>
                        </div>

                        <div className="flex items-center gap-2">
                            <span className="font-medium text-purple-800 dark:text-purple-200">
                                Status:
                            </span>
                            <span className={cn(
                                "text-xs px-1.5 py-0.5 rounded",
                                data.isActive
                                    ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                                    : "bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400"
                            )}>
                                {data.isActive ? 'Active' : 'Inactive'}
                            </span>
                        </div>

                        {data.email && (
                            <div className="text-purple-600 dark:text-purple-400 line-clamp-1">
                                📧 {data.email}
                            </div>
                        )}
                    </div>

                    {!data.email && !data.description && (
                        <div className="text-xs text-purple-600/70 dark:text-purple-400/70 pl-7 italic">
                            Click to configure
                        </div>
                    )}
                </div>

                {/* Schema-driven handles with custom styling */}
                {handles.map(handle => (
                    <SchemaHandle
                        key={handle.id}
                        handleSchema={handle}
                        className="!bg-purple-500 !border-purple-600 hover:!bg-purple-600 transition-colors"
                    />
                ))}
            </div>

            {/* Config Dialog with Dynamic Form */}
            {dataSchema && (
                <NodeConfigDialog
                    open={dialogOpen}
                    onOpenChange={setDialogOpen}
                    title="Configure Test Node"
                    description="Configure the test node using the dynamic form system"
                    content={
                        <DynamicForm
                            dataSchema={dataSchema}
                            initialData={data}
                            onSave={handleSave}
                            onCancel={handleCancel}
                        />
                    }
                />
            )}
        </>
    );
});

TestNode.displayName = 'TestNode';

