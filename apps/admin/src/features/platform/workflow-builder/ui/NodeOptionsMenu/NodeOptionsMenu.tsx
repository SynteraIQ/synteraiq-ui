import { MoreVertical, Trash2 } from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '@synteraiq/design-system';
import { cn } from '@synteraiq/design-system';
import type { NodeAction } from '../../providers/workflow-schema-provider';

interface NodeOptionsMenuProps {
    /**
     * Callback when delete is clicked
     */
    onDelete: () => void;

    /**
     * Whether the node can be deleted
     */
    isDeletable?: boolean;

    /**
     * Whether the delete button should be disabled (but still visible)
     */
    isDeleteDisabled?: boolean;

    /**
     * Reason why delete is disabled (shown in tooltip)
     */
    deleteDisabledReason?: string;

    /**
     * Custom label for the delete action
     * @default "Delete"
     */
    deleteLabel?: string;

    /**
     * Additional CSS classes for the trigger button
     */
    className?: string;

    /**
     * Custom actions to display in the menu
     */
    customActions?: NodeAction[];
}

/**
 * NodeOptionsMenu - Dropdown menu for node actions
 * 
 * Provides a clean options menu (3-dot icon) for node actions like delete.
 * Currently supports delete action, extensible for future actions.
 * 
 * @example
 * ```tsx
 * <NodeOptionsMenu
 *   onDelete={handleDelete}
 *   isDeletable={true}
 *   deleteLabel="Delete group and all children"
 * />
 * ```
 */
export function NodeOptionsMenu({
    onDelete,
    isDeletable = true,
    isDeleteDisabled = false,
    deleteDisabledReason,
    deleteLabel = 'Delete',
    className = '',
    customActions = [],
}: NodeOptionsMenuProps) {
    // Don't render if node is not deletable and no custom actions
    if (!isDeletable && customActions.length === 0) {
        return null;
    }

    return (
        <TooltipProvider>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <button
                        className={`flex-shrink-0 p-1 hover:bg-accent/10 rounded transition-colors ${className} cursor-pointer pointer-events-auto `}
                        title="Options"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <MoreVertical className="h-3.5 w-3.5 text-muted-foreground" />
                    </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                {/* Render custom actions first */}
                {customActions.map((action, index) => (
                    <Tooltip key={index}>
                        <TooltipTrigger asChild>
                            <div>
                                <DropdownMenuItem
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        if (!action.disabled) {
                                            action.onClick();
                                        }
                                    }}
                                    disabled={action.disabled}
                                    className={cn(
                                        'cursor-pointer',
                                        action.disabled && 'opacity-50 cursor-not-allowed',
                                        action.variant === 'destructive' && 'text-destructive focus:text-destructive focus:bg-destructive/10'
                                    )}
                                >
                                    <span className="mr-2">{action.icon}</span>
                                    <span>{action.label}</span>
                                </DropdownMenuItem>
                            </div>
                        </TooltipTrigger>
                        {action.disabled && action.disabledReason && (
                            <TooltipContent>{action.disabledReason}</TooltipContent>
                        )}
                    </Tooltip>
                ))}

                {/* Add separator if we have both custom actions and delete */}
                {customActions.length > 0 && isDeletable && <DropdownMenuSeparator />}

                {/* Render delete action if deletable */}
                {isDeletable && (
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <div>
                                <DropdownMenuItem
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        if (!isDeleteDisabled) {
                                            onDelete();
                                        }
                                    }}
                                    disabled={isDeleteDisabled}
                                    className={cn(
                                        "cursor-pointer",
                                        isDeleteDisabled && "opacity-50 cursor-not-allowed",
                                        "text-destructive focus:text-destructive focus:bg-destructive/10"
                                    )}
                                >
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    <span>{deleteLabel}</span>
                                </DropdownMenuItem>
                            </div>
                        </TooltipTrigger>
                        {isDeleteDisabled && deleteDisabledReason && (
                            <TooltipContent>{deleteDisabledReason}</TooltipContent>
                        )}
                    </Tooltip>
                )}
            </DropdownMenuContent>
        </DropdownMenu>
        </TooltipProvider>
    );
}

