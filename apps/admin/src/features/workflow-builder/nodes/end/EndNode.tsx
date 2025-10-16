import { memo } from 'react';
import { Square } from 'lucide-react';
import { cn } from '@synteraiq/design-system';
import { EndNodeProps } from './end-node.types';
import { useWorkflowSchemaStore } from '../../model/use-workflow-schema-store';
import { SchemaHandle } from '../../ui/SchemaHandle/SchemaHandle';
import { useNodeDimensions } from '../../hooks/use-node-dimensions';

/**
 * EndNode - A workflow end node
 *
 * Features:
 * - Fixed label "End"
 * - Red styling to indicate workflow end
 * - Only has target handle (incoming connections)
 * - No editing capabilities needed
 * - Uses schema-driven handles from workflow schema store
 */
export const EndNode = memo(({ data, id }: EndNodeProps) => {
    const handles = useWorkflowSchemaStore(state => state.getHandlesForNode('end'));
    const dimensionClasses = useNodeDimensions('end', id);

    return (
        <div className={cn(
            "bg-gradient-to-br from-red-50 to-rose-50",
            "border-2 border-red-500",
            "rounded-lg shadow-lg hover:shadow-xl transition-shadow duration-200",
            "relative",
            dimensionClasses
        )}>
            {/* Node content */}
            <div className="p-3 space-y-2 h-full overflow-auto">
                <div className="flex items-center gap-2">
                    <div className="bg-gradient-to-br from-red-500 to-rose-600 rounded-full p-1.5 shadow-md">
                        <Square className="h-4 w-4 text-white fill-white" />
                    </div>
                    <h3 className="text-sm font-bold text-red-900">
                        {data.label}
                    </h3>
                </div>
                <div className="text-xs font-medium text-red-700 bg-red-100/50 px-2 py-0.5 rounded inline-block">
                    Workflow End
                </div>
            </div>

            {handles.map(handle => (
                <SchemaHandle
                    key={handle.id}
                    handleSchema={handle}
                    className="!bg-red-500 !border-red-500"
                />
            ))}
        </div>
    );
});

EndNode.displayName = 'EndNode';
