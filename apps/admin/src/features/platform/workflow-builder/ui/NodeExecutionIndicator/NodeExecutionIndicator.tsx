import { memo } from 'react';
import { WorkflowStatus } from '@/src/features/platform/workflow/model/types';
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
    /** Custom display label (overrides status-based text) */
    label?: string;
    /** Custom variant (overrides status-based variant) */
    variant?: string;
    /** Rich content for display */
    content?: {
        primary?: string;
        secondary?: string;
        details?: Record<string, unknown>;
    };
    /** Tooltip configuration with variant and message */
    tooltip?: {
        variant?: 'success' | 'error' | 'warning' | 'info' | 'neutral';
        message: string;
    };
    /** Error message if status is failed */
    error?: {
        message: string;
    };
    /** Full proposal/approval context data */
    data?: Record<string, unknown>;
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
    label,
    variant,
    content,
    tooltip,
    error,
    data,
    compact = false,
    className,
    isGroupNode = false,
}: NodeExecutionIndicatorProps) => {
    if (!status) return null;

    // Use custom label if provided, otherwise fall back to status-based text
    const displayLabel = label || getExecutionStatusText(status);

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

    // Use custom variant if provided, otherwise fall back to status-based variant
    const badgeVariant = variant || getBadgeStatus(status);

    // Helper to get tooltip styling based on variant
    const getTooltipStyles = (tooltipVariant?: 'success' | 'error' | 'warning' | 'info' | 'neutral') => {
        switch (tooltipVariant) {
            case 'success':
                return {
                    className: 'bg-green-50 border border-green-200 text-green-800',
                    iconColor: 'text-green-600'
                };
            case 'error':
                return {
                    className: 'bg-red-50 border border-red-200 text-red-800',
                    iconColor: 'text-red-600'
                };
            case 'warning':
                return {
                    className: 'bg-yellow-50 border border-yellow-200 text-yellow-800',
                    iconColor: 'text-yellow-600'
                };
            case 'info':
                return {
                    className: 'bg-blue-50 border border-blue-200 text-blue-800',
                    iconColor: 'text-blue-600'
                };
            case 'neutral':
            default:
                return {
                    className: 'bg-gray-50 border border-gray-200 text-gray-800',
                    iconColor: 'text-gray-600'
                };
        }
    };

    return (
        <div className={cn('pointer-events-none', className)}>
            {/* Status Badge - Top Right Corner */}
            <div className="absolute -top-2 -right-2 z-10 pointer-events-auto flex items-center gap-1">
                <StatusBadge
                    status={badgeVariant as any}
                    text={displayLabel}
                    compact={compact}
                    className="shadow-md"
                />

                {/* Custom Tooltip - shown if provided */}
                {tooltip?.message && (
                    <TooltipProvider delayDuration={200}>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <div className={cn(
                                    "cursor-help p-0.5 rounded-full border",
                                    tooltip.variant === 'success' && "bg-green-50 border-green-200",
                                    tooltip.variant === 'error' && "bg-red-50 border-red-200",
                                    tooltip.variant === 'warning' && "bg-yellow-50 border-yellow-200",
                                    tooltip.variant === 'info' && "bg-blue-50 border-blue-200",
                                    (!tooltip.variant || tooltip.variant === 'neutral') && "bg-gray-50 border-gray-200"
                                )}>
                                    <AlertCircle className={cn(
                                        "h-4 w-4",
                                        tooltip.variant === 'success' && "text-green-600",
                                        tooltip.variant === 'error' && "text-red-600",
                                        tooltip.variant === 'warning' && "text-yellow-600",
                                        tooltip.variant === 'info' && "text-blue-600",
                                        (!tooltip.variant || tooltip.variant === 'neutral') && "text-gray-600"
                                    )} />
                                </div>
                            </TooltipTrigger>
                            <TooltipContent
                                className={cn(
                                    "shadow-lg max-w-xs z-[200]",
                                    getTooltipStyles(tooltip.variant).className
                                )}
                                side="bottom"
                                sideOffset={8}
                            >
                                <div className="flex items-start gap-2 p-1">
                                    <AlertCircle className={cn(
                                        "h-3.5 w-3.5 flex-shrink-0 mt-0.5",
                                        getTooltipStyles(tooltip.variant).iconColor
                                    )} />
                                    <div className="text-xs space-y-1">
                                        {Array.isArray(tooltip.message) ? (
                                            tooltip.message.map((line, idx) => (
                                                <p key={idx}>{line}</p>
                                            ))
                                        ) : (
                                            <p>{tooltip.message}</p>
                                        )}
                                    </div>
                                </div>
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                )}

                {/* Error Icon with Tooltip - for failed status (legacy support) */}
                {!tooltip?.message && status === WorkflowStatus.FAILED && error?.message && (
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
                                    <div className="text-xs space-y-1">
                                        {Array.isArray(error.message) ? (
                                            error.message.map((line, idx) => (
                                                <p key={idx}>{line}</p>
                                            ))
                                        ) : (
                                            <p>{error.message}</p>
                                        )}
                                    </div>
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
