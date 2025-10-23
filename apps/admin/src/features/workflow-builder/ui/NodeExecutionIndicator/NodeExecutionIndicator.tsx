import { memo } from 'react';
import { WorkflowStatus } from '@/src/features/workflow/model/types';
import {
    StatusBadge,
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
    cn,
} from '@synteraiq/design-system';
import { AlertCircle, Loader2 } from 'lucide-react';
import { getExecutionStatusText, mapTemporalStatusToSemanticStatus } from '../../utils/execution-utils';

export interface NodeExecutionIndicatorProps {
    /** Execution status from Temporal */
    status?: WorkflowStatus;
    /** Error message if status is failed */
    error?: {
        message: string;
    };
    /** Compact mode for smaller displays */
    compact?: boolean;
    /** Additional CSS classes */
    className?: string;
    /** Whether this is a group node (affects error display) */
    isGroupNode?: boolean;
}

/**
 * NodeExecutionIndicator - Shows execution status on workflow nodes
 *
 * Displays:
 * - Status badge in top-right corner
 * - Loading spinner for running status
 * - Error message overlay for failed status
 *
 * @example
 * ```tsx
 * <NodeExecutionIndicator
 *   status={WorkflowStatus.RUNNING}
 *   compact
 * />
 * ```
 */
export const NodeExecutionIndicator = memo(({
    status,
    error,
    compact = false,
    className,
    isGroupNode = false,
}: NodeExecutionIndicatorProps) => {
    if (!status) return null;

    const semanticStatus = mapTemporalStatusToSemanticStatus(status);
    const statusText = getExecutionStatusText(status);

    // Map WorkflowStatus to StatusBadge status
    const getBadgeStatus = (workflowStatus: WorkflowStatus) => {
        switch (workflowStatus) {
            case WorkflowStatus.COMPLETED:
                return 'completed';
            case WorkflowStatus.FAILED:
                return 'failed';
            case WorkflowStatus.RUNNING:
                return 'in_progress';
            case WorkflowStatus.WAITING:
            case WorkflowStatus.PAUSED:
                return 'on_hold';
            case WorkflowStatus.PENDING:
                return 'pending';
            default:
                return 'default';
        }
    };

    return (
        <div className={cn('pointer-events-none', className)}>
            {/* Status Badge - Top Right Corner */}
            <div className="absolute -top-2 -right-2 z-10 pointer-events-auto flex items-center gap-1">
                <StatusBadge
                    status={getBadgeStatus(status) as any}
                    text={statusText}
                    compact={compact}
                    className="shadow-md"
                />

                {/* Error Icon with Tooltip - for all nodes */}
                {status === WorkflowStatus.FAILED && error?.message && (
                    <TooltipProvider delayDuration={200}>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <div className="cursor-help p-0.5 bg-red-50 border border-red-200 rounded-full">
                                    <AlertCircle className="h-4 w-4 text-red-600" />
                                </div>
                            </TooltipTrigger>
                            <TooltipContent
                                className="bg-red-50 border border-red-200 text-red-800 shadow-lg max-w-xs z-[200]"
                                side="bottom"
                                sideOffset={8}
                            >
                                <div className="flex items-start gap-2 p-1">
                                    <AlertCircle className="h-3.5 w-3.5 text-red-600 flex-shrink-0 mt-0.5" />
                                    <p className="text-xs">{error.message}</p>
                                </div>
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                )}

                {/* Loading Spinner Icon for Running Status */}
                {status === WorkflowStatus.RUNNING && (
                    <Loader2 className="absolute -right-1 -top-1 h-3 w-3 animate-spin text-blue-600" />
                )}
            </div>
        </div>
    );
});

NodeExecutionIndicator.displayName = 'NodeExecutionIndicator';
