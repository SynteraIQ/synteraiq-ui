import { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { Play } from 'lucide-react';
import { StartNodeProps } from './start-node.types';

/**
 * StartNode - A workflow start node
 *
 * Features:
 * - Fixed label "On Proposal Submit"
 * - Green styling to indicate workflow start
 * - Only has source handle (outgoing connections)
 * - No editing capabilities needed
 */
export const StartNode = memo(({ data }: StartNodeProps) => {
    return (
        <div className="bg-green-50 border-2 border-green-500 rounded-md shadow-md min-w-[200px]">
            {/* Node content */}
            <div className="p-4 space-y-2">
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

            {/* Source handle - for outgoing connections */}
            <Handle
                type="source"
                position={Position.Bottom}
                className="!bg-green-500 !border-green-500"
            />
        </div>
    );
});

StartNode.displayName = 'StartNode';
