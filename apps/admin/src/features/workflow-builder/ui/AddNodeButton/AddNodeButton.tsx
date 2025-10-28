import { memo, useCallback } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@synteraiq/design-system';
import { useWorkflowSchemaContext } from '../../providers/use-workflow-schema-context';
import { AddNodeButtonProps } from './add-node-button.types';

/**
 * AddNodeButton - A reusable button component for adding nodes
 *
 * Features:
 * - Renders a circular plus button
 * - Opens the Step Palette with filtering applied
 * - Can be used in edges, unconnected nodes, or anywhere else
 * - Supports filtering via allowedNodeTypes and blockedNodeTypes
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
}: AddNodeButtonProps) => {
    const { openPalette } = useWorkflowSchemaContext();

    const handleClick = useCallback(() => {
        openPalette(onNodeSelect, { allowedNodeTypes, blockedNodeTypes, closeOnSelect });
    }, [openPalette, onNodeSelect, allowedNodeTypes, blockedNodeTypes, closeOnSelect]);

    return (
        <Button
            size="icon"
            onClick={handleClick}
            className="h-8 w-8 shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-110 border-2 bg-secondary hover:bg-secondary"
        >
            <Plus className="h-4 w-4 text-gray-700" />
        </Button>
    );
});

AddNodeButton.displayName = 'AddNodeButton';

