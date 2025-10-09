import { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { Square } from 'lucide-react';
import { EndNodeProps } from './end-node.types';

/**
 * EndNode - A workflow end node
 *
 * Features:
 * - Fixed label "End"
 * - Red styling to indicate workflow end
 * - Only has target handle (incoming connections)
 * - No editing capabilities needed
 */
export const EndNode = memo(({ data }: EndNodeProps) => {
    return (
        <div className="bg-red-50 border-2 border-red-500 rounded-md shadow-md min-w-[200px]">
            {/* Target handle - for incoming connections */}
            <Handle
                type="target"
                position={Position.Top}
                className="!bg-red-500 !border-red-500"
            />

            {/* Node content */}
            <div className="p-4 space-y-2">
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
        </div>
    );
});

EndNode.displayName = 'EndNode';
