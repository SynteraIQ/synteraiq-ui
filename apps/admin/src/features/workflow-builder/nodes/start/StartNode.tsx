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
        <div className={cn(
            "bg-gradient-to-br from-green-50 to-emerald-50",
            "border-2 border-green-500",
            "rounded-lg shadow-lg hover:shadow-xl transition-shadow duration-200",
            "relative",
            dimensionClasses
        )}>
            <div className="p-3 space-y-2 h-full overflow-auto">
                <div className="flex items-center gap-2">
                    <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-full p-1.5 shadow-md">
                        <Play className="h-4 w-4 text-white fill-white" />
                    </div>
                    <h3 className="text-sm font-bold text-green-900">
                        {data.label}
                    </h3>
                </div>
                <div className="text-xs font-medium text-green-700 bg-green-100/50 px-2 py-0.5 rounded inline-block">
                    Workflow Start
                </div>
            </div>

            {handles.map(handle => (
                <SchemaHandle
                    key={handle.id}
                    handleSchema={handle}
                    className="!bg-green-500 !border-green-500"
                />
            ))}
        </div>
    );
});

StartNode.displayName = 'StartNode';
