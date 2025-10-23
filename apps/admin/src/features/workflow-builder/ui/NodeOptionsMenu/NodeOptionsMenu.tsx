import { MoreVertical, Trash2 } from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@synteraiq/design-system';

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
     * Custom label for the delete action
     * @default "Delete"
     */
    deleteLabel?: string;

    /**
     * Additional CSS classes for the trigger button
     */
    className?: string;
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
    deleteLabel = 'Delete',
    className = '',
}: NodeOptionsMenuProps) {
    // Don't render if node is not deletable
    if (!isDeletable) {
        return null;
    }

    return (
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
                <DropdownMenuItem
                    onClick={(e) => {
                        e.stopPropagation();
                        onDelete();
                    }}
                    className="text-destructive focus:text-destructive focus:bg-destructive/10 cursor-pointer"
                >
                    <Trash2 className="mr-2 h-4 w-4" />
                    <span>{deleteLabel}</span>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

