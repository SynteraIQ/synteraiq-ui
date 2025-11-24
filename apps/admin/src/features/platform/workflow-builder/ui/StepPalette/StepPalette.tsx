'use client';

import { useWorkflowSchemaContext } from '@/src/features/platform/workflow-builder/providers/use-workflow-schema-context';
import { Button, Input } from '@synteraiq/design-system';
import { ArrowLeft, Plus, Search } from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import { useMemo, useState } from 'react';
import type { NodeSchema, NodeType } from '@/src/features/platform/workflow-builder/model/workflow-schema.types';
import { getFilteredNodeTypes } from '@/src/features/platform/workflow-builder/utils/workflow-utils';
import { useReactFlow } from '@xyflow/react';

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

interface CategoryInfo {
    name: string;
    label: string;
    description: string;
    icon: string;
    order: number;
    stepCount: number;
}

export function StepPalette({ onAddStep, allowedNodeTypes, blockedNodeTypes, closeOnSelect = false, blockedNodeCategories }: StepPaletteProps) {
    const { schema, closePalette } = useWorkflowSchemaContext();
    const nodes = useReactFlow().getNodes();
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');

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

    // Build category info list
    const categories = useMemo<CategoryInfo[]>(() => {
        const categoryList: CategoryInfo[] = [];

        Object.entries(groupedSteps).forEach(([categoryName, steps]) => {
            const metadata = schema?.categoryMetadata?.[categoryName];
            
            categoryList.push({
                name: categoryName,
                label: metadata?.label || categoryName,
                description: metadata?.description || 'Steps in this category',
                icon: metadata?.icon || 'FolderOpen',
                order: metadata?.order ?? 999,
                stepCount: steps.length,
            });
        });

        // Sort by order
        categoryList.sort((a, b) => a.order - b.order);

        return categoryList;
    }, [groupedSteps, schema]);

    // Filter categories based on workflow state
    const availableCategories = useMemo<CategoryInfo[]>(() => {
        if (nodes.length === 0) {
            // Empty workflow - only show triggers
            return categories.filter(cat => cat.name === 'triggers');
        } else {
            // Has nodes - show all categories except triggers
            return categories.filter(cat => cat.name !== 'triggers');
        }
    }, [categories, nodes.length]);

    // Filter categories based on search
    const filteredCategories = useMemo(() => {
        if (!searchQuery.trim()) return availableCategories;

        const lowerQuery = searchQuery.toLowerCase();
        return availableCategories.filter(cat => 
            cat.label.toLowerCase().includes(lowerQuery) ||
            cat.description.toLowerCase().includes(lowerQuery)
        );
    }, [availableCategories, searchQuery]);

    // Filter steps based on search
    const filteredSteps = useMemo(() => {
        if (!selectedCategory) return [];

        const steps = groupedSteps[selectedCategory] || [];

        if (!searchQuery.trim()) return steps;

        const lowerQuery = searchQuery.toLowerCase();
        return steps.filter(({ schema }) =>
            schema.display.label.toLowerCase().includes(lowerQuery) ||
            schema.display.description.toLowerCase().includes(lowerQuery)
        );
    }, [selectedCategory, groupedSteps, searchQuery]);

    // Get icon component from schema
    const getIconComponent = (iconName?: string) => {
        if (!iconName) return Plus;
        const Icon = (LucideIcons as any)[iconName];
        return Icon || Plus;
    };

    // Handle back navigation
    const handleBack = () => {
        setSelectedCategory(null);
        setSearchQuery('');
    };

    // Handle category click
    const handleCategoryClick = (categoryName: string) => {
        setSelectedCategory(categoryName);
        setSearchQuery('');
    };

    return (
        <div className="w-80 h-full border-l border-border bg-background flex flex-col">
            {/* Header */}
            <div className="px-4 py-3 border-b border-border bg-background">
                <div className="flex items-center gap-2 mb-3">
                    {selectedCategory && (
                        <Button
                            size="sm"
                            variant="ghost"
                            onClick={handleBack}
                            className="h-8 w-8 p-0"
                        >
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    )}
                    <div className="flex-1">
                        <h2 className="text-sm font-semibold">
                            {selectedCategory ? availableCategories.find(c => c.name === selectedCategory)?.label : 'Add Steps'}
                        </h2>
                        {!selectedCategory && (
                            <p className="text-xs text-muted-foreground mt-0.5">
                                {nodes.length === 0 ? 'Choose a trigger to start' : 'Select a category'}
                            </p>
                        )}
                    </div>
                </div>

                {/* Search Bar */}
                <div className="relative">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                    <Input
                        type="text"
                        placeholder={selectedCategory ? "Search steps..." : "Search categories..."}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="h-8 pl-8 text-sm"
                    />
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-4">
                {!selectedCategory ? (
                    // Categories Page
                    <div className="space-y-2">
                        {filteredCategories.length === 0 ? (
                            <div className="text-center py-8">
                                <p className="text-sm text-muted-foreground">No categories found</p>
                            </div>
                        ) : (
                            filteredCategories.map((category) => {
                                const Icon = getIconComponent(category.icon);

                                return (
                                    <button
                                        key={category.name}
                                        onClick={() => handleCategoryClick(category.name)}
                                        className="w-full text-left p-4 rounded-lg border border-border bg-card hover:bg-accent hover:border-accent-foreground/20 transition-colors"
                                    >
                                        <div className="flex items-start gap-3">
                                            {/* Icon */}
                                            <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                                                <Icon className="h-5 w-5 text-primary" />
                                            </div>

                                            {/* Content */}
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center justify-between gap-2 mb-1">
                                                    <h3 className="text-sm font-semibold truncate">
                                                        {category.label}
                                                    </h3>
                                                    <span className="text-xs text-muted-foreground flex-shrink-0">
                                                        {category.stepCount} {category.stepCount === 1 ? 'step' : 'steps'}
                                                    </span>
                                                </div>
                                                <p className="text-xs text-muted-foreground line-clamp-2">
                                                    {category.description}
                                                </p>
                                            </div>
                                        </div>
                                    </button>
                                );
                            })
                        )}
                    </div>
                ) : (
                    // Steps Page
                    <div className="space-y-2">
                        {filteredSteps.length === 0 ? (
                            <div className="text-center py-8">
                                <p className="text-sm text-muted-foreground">
                                    {searchQuery ? 'No steps found' : 'No steps in this category'}
                                </p>
                            </div>
                        ) : (
                            filteredSteps.map(({ type, schema }) => {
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
                            })
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
