import { memo, useCallback, useMemo } from 'react';
import { Plus, FolderPlus } from 'lucide-react';
import {
    Button,
    DropdownMenu,
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuItem,
} from '@synteraiq/design-system';
import { useWorkflowSchemaContext } from '../../providers/use-workflow-schema-context';
import { AddNodeButtonProps } from './add-node-button.types';

/**
 * AddNodeButton - A reusable button component for adding nodes
 *
 * Features:
 * - Renders a circular plus button that opens a dropdown menu
 * - Offers "Add Step" (opens Step Palette) and "Add Step Group" (adds group directly)
 * - Can be used in edges, unconnected nodes, or anywhere else
 * - Supports filtering via allowedNodeTypes and blockedNodeTypes
 * - Shows/hides group option based on filtering rules
 *
 * @example
 * ```tsx
 * <AddNodeButton
 *   allowedNodeTypes={['approval', 'emailNotification']}
 *   onNodeSelect={(nodeType) => createNode(nodeType)}
 * />
 * ```
 */
export const AddNodeButton = memo(({
    allowedNodeTypes,
    blockedNodeTypes,
    onNodeSelect,
    closeOnSelect = false,
    blockedNodeCategories,
}: AddNodeButtonProps) => {
    const { openPalette, schema } = useWorkflowSchemaContext();

    // Check if group is allowed based on filtering rules
    const isGroupAllowed = useMemo(() => {
        // If group is explicitly blocked, don't show it
        if (blockedNodeTypes?.includes('group')) {
            return false;
        }
        // If allowedNodeTypes is defined, group must be in it
        if (allowedNodeTypes && !allowedNodeTypes.includes('group')) {
            return false;
        }
        // Check if group exists in schema
        if (!schema?.nodeSchemas['group']) {
            return false;
        }
        return true;
    }, [allowedNodeTypes, blockedNodeTypes, schema]);

    const handleAddStep = useCallback((e: React.MouseEvent) => {
        e.stopPropagation();
        openPalette(onNodeSelect, { allowedNodeTypes, blockedNodeTypes, closeOnSelect, blockedNodeCategories });
    }, [openPalette, onNodeSelect, allowedNodeTypes, blockedNodeTypes, closeOnSelect, blockedNodeCategories]);

    const handleAddGroup = useCallback((e: React.MouseEvent) => {
        e.stopPropagation();
        onNodeSelect('group');
    }, [onNodeSelect]);

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    size="icon"
                    className="h-8 w-8 shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-110 border-2 bg-secondary hover:bg-secondary"
                >
                    <Plus className="h-4 w-4 text-gray-700" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="center" className="w-48">
                <DropdownMenuItem
                    onClick={handleAddStep}
                    className="cursor-pointer"
                >
                    <Plus className="mr-2 h-4 w-4" />
                    <span>Add Step</span>
                </DropdownMenuItem>
                {isGroupAllowed && (
                    <DropdownMenuItem
                        onClick={handleAddGroup}
                        className="cursor-pointer"
                    >
                        <FolderPlus className="mr-2 h-4 w-4" />
                        <span>Add Step Group</span>
                    </DropdownMenuItem>
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    );
});

AddNodeButton.displayName = 'AddNodeButton';

