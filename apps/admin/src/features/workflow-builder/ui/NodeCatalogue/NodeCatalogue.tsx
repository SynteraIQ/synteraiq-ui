import { memo, useMemo, useState } from 'react';
import {
    Popover,
    PopoverTrigger,
    PopoverContent,
} from '@synteraiq/design-system';
import { cn } from '@synteraiq/design-system';
import { useWorkflowSchemaStore } from '../../model/use-workflow-schema-store';
import { NodeCatalogueProps } from './node-catalogue.types';
import { NodeType } from '../../model/workflow-schema.types';
import { getFilteredNodeTypes } from '../../utils/workflow-utils';

/**
 * NodeCatalogue - A popover component that displays available node types
 * 
 * Features:
 * - Reads node schemas from workflow schema store
 * - Filters nodes based on allowedNodeTypes and blockedNodeTypes
 * - Displays node label and description
 * - Calls onNodeSelect when a node is clicked
 */
export const NodeCatalogue = memo(({
    allowedNodeTypes,
    blockedNodeTypes,
    onNodeSelect,
    children
}: NodeCatalogueProps) => {
    const [open, setOpen] = useState(false);
    const schema = useWorkflowSchemaStore(state => state.schema);

    // Get available node options based on allowed and blocked types
    const availableNodes = useMemo(() => {
        if (!schema) {
            return [];
        }

        // Get all available node types from schema
        const allNodeTypes = Object.keys(schema.nodeSchemas) as NodeType[];

        // Apply filtering logic
        const filteredTypes = getFilteredNodeTypes(
            allowedNodeTypes,
            blockedNodeTypes,
            allNodeTypes
        );

        return filteredTypes
            .map(nodeType => {
                const nodeSchema = schema.nodeSchemas[nodeType];
                if (!nodeSchema) return null;

                // Filter out nodes marked as ignoreInCatalogue
                if (nodeSchema.display.ignoreInCatalogue) {
                    return null;
                }

                return {
                    type: nodeType,
                    label: nodeSchema.display.label,
                    description: nodeSchema.display.description,
                };
            })
            .filter((node): node is { type: NodeType; label: string; description: string } => node !== null);
    }, [schema, allowedNodeTypes, blockedNodeTypes]);

    const handleNodeClick = (nodeType: NodeType) => {
        onNodeSelect(nodeType);
        setOpen(false);
    };

    // Don't render if no nodes available
    if (availableNodes.length === 0) {
        return null;
    }

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                {children}
            </PopoverTrigger>
            <PopoverContent
                className="w-72 p-2"
                align="center"
                sideOffset={8}
            >
                <div className="space-y-1">
                    <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">
                        Add Groups or Steps
                    </div>
                    {availableNodes.map(node => (
                        <button
                            key={node.type}
                            onClick={() => handleNodeClick(node.type)}
                            className={cn(
                                "w-full text-left px-3 py-2 rounded-sm",
                                "hover:bg-accent hover:text-accent-foreground",
                                "focus:bg-accent focus:text-accent-foreground",
                                "transition-colors cursor-pointer",
                                "outline-none"
                            )}
                        >
                            <div className="text-sm font-medium">{node.label}</div>
                            <div className="text-xs text-muted-foreground mt-0.5">
                                {node.description}
                            </div>
                        </button>
                    ))}
                </div>
            </PopoverContent>
        </Popover>
    );
});

NodeCatalogue.displayName = 'NodeCatalogue';

