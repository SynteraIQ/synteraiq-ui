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
        <div className={cn("bg-red-50 border-2 border-red-500 rounded-md shadow-md", dimensionClasses)}>
            {/* Node content */}
            <div className="p-4 space-y-2 h-full overflow-auto">
                <div className="flex items-center gap-2">
                    <div className="bg-red-500 rounded-full p-1">
                        <Square className="h-4 w-4 text-white fill-white" />
                    </div>
                    <h3 className="text-sm font-semibold text-red-800">
                        {data.label}
                    </h3>
                </div>
                <div className="text-xs text-red-600">
                    Workflow End
                </div>
            </div>

            {handles.map(handle => (
                <SchemaHandle
                    key={handle.id}
                    handleSchema={handle}
                    sourceNodeId={id}
                    className="!bg-red-500 !border-red-500"
                />
            ))}
        </div>
    );
});

EndNode.displayName = 'EndNode';
