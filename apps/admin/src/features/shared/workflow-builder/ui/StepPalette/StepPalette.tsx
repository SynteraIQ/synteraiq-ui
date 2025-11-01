'use client';

import { useWorkflowSchemaContext } from '@/src/features/shared/workflow-builder/providers/use-workflow-schema-context';
import { Button } from '@synteraiq/design-system';
import { Plus } from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import { useMemo } from 'react';
import type { NodeSchema, NodeType } from '@/src/features/shared/workflow-builder/model/workflow-schema.types';
import { getFilteredNodeTypes } from '@/src/features/shared/workflow-builder/utils/workflow-utils';

interface StepPaletteProps {
    onAddStep: (stepType: string) => void;
    allowedNodeTypes?: NodeType[];
    blockedNodeTypes?: NodeType[];
    closeOnSelect?: boolean;
    blockedNodeCategories?: string[];
}

interface StepTypeItem {
    type: string;
    schema: NodeSchema;
}

interface GroupedSteps {
    [category: string]: StepTypeItem[];
}

export function StepPalette({ onAddStep, allowedNodeTypes, blockedNodeTypes, closeOnSelect = false, blockedNodeCategories }: StepPaletteProps) {
    const { schema, closePalette } = useWorkflowSchemaContext();

    // Group step types by category with filtering
    const groupedSteps = useMemo<GroupedSteps>(() => {
        const groups: GroupedSteps = {};

        // Guard against undefined schema
        if (!schema?.nodeSchemas) {
            return groups;
        }

        // Get all available node types from schema
        const allNodeTypes = Object.keys(schema.nodeSchemas) as NodeType[];

        // Apply filtering logic
        const filteredTypes = getFilteredNodeTypes(
            allowedNodeTypes,
            blockedNodeTypes,
            allNodeTypes
        );

        // Only process filtered types
        filteredTypes.forEach((type) => {
            const nodeSchema = schema.nodeSchemas[type];

            if (!nodeSchema) return;

            // Skip steps that should be ignored in catalogue
            if (nodeSchema.display.ignoreInCatalogue) {
                return;
            }

            // Skip steps that can't be added
            if (nodeSchema.constraints?.canAdd === false) {
                return;
            }

            const category = nodeSchema.display.category || 'Uncategorized';

            if (!groups[category]) {
                groups[category] = [];
            }

            groups[category].push({
                type,
                schema: nodeSchema,
            });
        });

        // Filter out blocked categories
        if (blockedNodeCategories && blockedNodeCategories.length > 0) {
            blockedNodeCategories.forEach(cat => {
                delete groups[cat];
            });
        }

        return groups;
    }, [schema, allowedNodeTypes, blockedNodeTypes, blockedNodeCategories]);

    // Get icon component from schema
    const getIconComponent = (iconName?: string) => {
        if (!iconName) return Plus;
        const Icon = (LucideIcons as any)[iconName];
        return Icon || Plus;
    };

    return (
        <div className="w-72 h-full border-l border-border bg-muted/30 flex flex-col">
            {/* Header */}
            <div className="px-4 py-4 border-b border-border bg-background/50">
                <h2 className="text-sm font-semibold">Add Steps</h2>
                <p className="text-xs text-muted-foreground mt-1">
                    Click a step to add it to your workflow
                </p>
            </div>

            {/* Step Categories */}
            <div className="flex-1 overflow-y-auto p-4 space-y-6">
                {Object.entries(groupedSteps).map(([category, steps]) => (
                    <div key={category}>
                        {/* Category Header */}
                        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
                            {category}
                        </h3>

                        {/* Step Items */}
                        <div className="space-y-2">
                            {steps.map(({ type, schema }) => {
                                const Icon = getIconComponent(schema.header?.icon);
                                const iconBg = schema.header?.iconBackground || 'bg-muted';
                                const iconColor = schema.header?.iconColor || 'text-foreground';

                                return (
                                    <Button
                                        key={type}
                                        variant="outline"
                                        className="w-full justify-start gap-3 h-auto py-3 px-3 hover:bg-accent"
                                        onClick={() => {
                                            onAddStep(type);
                                            if (closeOnSelect) {
                                                closePalette();
                                            }
                                        }}
                                    >
                                        {/* Icon */}
                                        <div
                                            className={`flex-shrink-0 w-8 h-8 rounded-md flex items-center justify-center ${iconBg}`}
                                        >
                                            <Icon className={`h-4 w-4 ${iconColor}`} />
                                        </div>

                                        {/* Label and Description */}
                                        <div className="flex-1 text-left min-w-0">
                                            <div className="text-sm font-medium truncate">
                                                {schema.display.label}
                                            </div>
                                            <div className="text-xs text-muted-foreground line-clamp-2">
                                                {schema.display.description}
                                            </div>
                                        </div>
                                    </Button>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
