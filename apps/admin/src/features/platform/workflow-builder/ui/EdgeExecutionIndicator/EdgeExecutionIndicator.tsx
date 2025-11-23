import { memo } from 'react';
import { WorkflowStatus } from '@/src/features/platform/workflow/model/types';
import { StatusIcon } from '@synteraiq/design-system';
import { Loader2 } from 'lucide-react';
import { mapTemporalStatusToSemanticStatus } from '../../utils/execution-utils';

export interface EdgeExecutionIndicatorProps {
    /** Execution status from Temporal */
    status?: WorkflowStatus;
    /** X position for the indicator */
    x: number;
    /** Y position for the indicator */
    y: number;
}

/**
 * EdgeExecutionIndicator - Shows execution status on workflow edges
 *
 * Displays a small status icon at the edge midpoint
 * - Completed: Green checkmark
 * - Running: Blue spinning loader
 * - Failed: Red X
 * - Other: Appropriate status icon
 *
 * @example
 * ```tsx
 * <EdgeExecutionIndicator
 *   status={WorkflowStatus.COMPLETED}
 *   x={labelX}
 *   y={labelY}
 * />
 * ```
 */
export const EdgeExecutionIndicator = memo(({
    status,
    x,
    y,
}: EdgeExecutionIndicatorProps) => {
    if (!status || status === WorkflowStatus.PENDING) return null;

    const semanticStatus = mapTemporalStatusToSemanticStatus(status);

    return (
        <div
            style={{
                position: 'absolute',
                transform: `translate(-50%, -50%) translate(${x}px,${y}px)`,
                pointerEvents: 'none',
            }}
            className="z-10"
        >
            <div className="bg-white rounded-full p-1 shadow-md border border-gray-200">
                {status === WorkflowStatus.RUNNING ? (
                    <Loader2 className="h-3 w-3 animate-spin text-blue-600" />
                ) : (
                    <StatusIcon semantic={semanticStatus} className="h-3 w-3" />
                )}
            </div>
        </div>
    );
});

EdgeExecutionIndicator.displayName = 'EdgeExecutionIndicator';
