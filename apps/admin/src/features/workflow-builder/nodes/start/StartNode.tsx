import { memo } from 'react';
import { Play } from 'lucide-react';
import { cn } from '@synteraiq/design-system';
import { StartNodeProps } from './start-node.types';
import { useWorkflowSchemaStore } from '../../model/use-workflow-schema-store';
import { SchemaHandle } from '../../ui/SchemaHandle/SchemaHandle';
import { useNodeDimensions } from '../../hooks/use-node-dimensions';

export const StartNode = memo(({ data, id }: StartNodeProps) => {
    const handles = useWorkflowSchemaStore(state => state.getHandlesForNode('start'));
    const dimensionClasses = useNodeDimensions('start', id);

    return (
        <div className={cn("bg-green-50 border-2 border-green-500 rounded-md shadow-md", dimensionClasses)}>
            <div className="p-4 space-y-2 h-full overflow-auto">
                <div className="flex items-center gap-2">
                    <div className="bg-green-500 rounded-full p-1">
                        <Play className="h-4 w-4 text-white fill-white" />
                    </div>
                    <h3 className="text-sm font-semibold text-green-800">
                        {data.label}
                    </h3>
                </div>
                <div className="text-xs text-green-600">
                    Workflow Start
                </div>
            </div>

            {handles.map(handle => (
                <SchemaHandle
                    key={handle.id}
                    handleSchema={handle}
                    sourceNodeId={id}
                    className="!bg-green-500 !border-green-500"
                />
            ))}
        </div>
    );
});

StartNode.displayName = 'StartNode';
