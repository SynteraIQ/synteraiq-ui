import { memo } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@synteraiq/design-system';
import { NodeCatalogue } from '../NodeCatalogue/NodeCatalogue';
import { AddNodeButtonProps } from './add-node-button.types';

/**
 * AddNodeButton - A reusable button component for adding nodes
 *
 * Features:
 * - Renders a circular plus button
 * - Opens NodeCatalogue popover to select node type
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
}: AddNodeButtonProps) => {
    return (
        <NodeCatalogue
            allowedNodeTypes={allowedNodeTypes}
            blockedNodeTypes={blockedNodeTypes}
            onNodeSelect={onNodeSelect}
        >
            <Button
                size="icon"
                className="h-8 w-8 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-110 bg-white border-2 border-gray-300 hover:bg-secondary"
            >
                <Plus className="h-4 w-4 text-gray-700" />
            </Button>
        </NodeCatalogue>
    );
});

AddNodeButton.displayName = 'AddNodeButton';

