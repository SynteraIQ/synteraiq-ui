'use client';

import { useCallback, useEffect, useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { useReactFlow } from '@xyflow/react';
import { Button, ScrollArea, Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@synteraiq/design-system';
import { X, ChevronRight, Plus, Trash2, Workflow } from 'lucide-react';
import { cn } from '@synteraiq/design-system';
import { toast } from 'sonner';
import { useWorkflowSchemaContext } from '../../providers/use-workflow-schema-context';
import { ConditionalPanelProps } from './conditional-panel.types';
import type { Condition, ConditionalGroup, ConditionalInstance, ConditionOperator, ConditionalFieldSchema } from '../../model/workflow-schema.types';

/**
 * ConditionalPanel - Side panel for configuring conditional branching rules
 *
 * Zapier-style UI pattern with:
 * - Multiple OR groups (at least one must be true)
 * - AND conditions within each group (all must be true)
 * - Field selector, operator selector, value input
 * - Add/remove conditions and groups
 *
 * @example
 * ```tsx
 * <ConditionalPanel
 *   nodeId={selectedNodeId}
 *   isOpen={isConditionalPanelOpen}
 *   onClose={() => closeConditionalPanel()}
 * />
 * ```
 */
export function ConditionalPanel({
    nodeId,
    isOpen,
    onClose,
}: ConditionalPanelProps) {
    const { getNodes, setNodes } = useReactFlow();
    const { schema, getNodeSchema } = useWorkflowSchemaContext();
    
    // Get the selected node
    const selectedNode = useMemo(() => {
        if (!nodeId) return null;
        const nodes = getNodes();
        return nodes.find(n => n.id === nodeId) || null;
    }, [nodeId, getNodes]);

    const nodeSchema = selectedNode ? getNodeSchema(String(selectedNode.data.nodeType)) : null;
    const conditionalsConfig = nodeSchema?.conditionals;

    // Local state for conditional rules
    const [conditionalData, setConditionalData] = useState<ConditionalInstance>({
        groups: [{ conditions: [{ field: '', operator: 'equals', value: '' }] }],
    });

    // Initialize conditional data from node
    useEffect(() => {
        if (selectedNode?.data.conditionals) {
            setConditionalData(selectedNode.data.conditionals as ConditionalInstance);
        } else {
            // Initialize with one empty group
            setConditionalData({
                groups: [{ conditions: [{ field: '', operator: 'equals', value: '' }] }],
            });
        }
    }, [selectedNode]);

    // Default operators based on field type
    const getOperatorsForField = useCallback((fieldSchema: ConditionalFieldSchema | undefined): ConditionOperator[] => {
        if (!fieldSchema) {
            return ['equals', 'not_equals', 'is_empty', 'is_not_empty'];
        }

        // If custom conditions are specified, use them
        if (fieldSchema.conditions && fieldSchema.conditions.length > 0) {
            return fieldSchema.conditions as ConditionOperator[];
        }

        // Default operators based on type
        switch (fieldSchema.type) {
            case 'number':
                return ['equals', 'not_equals', 'greater_than', 'less_than', 'greater_than_or_equal', 'less_than_or_equal', 'is_empty', 'is_not_empty'];
            case 'string':
            case 'email':
            case 'url':
                return ['equals', 'not_equals', 'contains', 'not_contains', 'is_empty', 'is_not_empty'];
            case 'boolean':
                return ['equals', 'not_equals'];
            case 'select':
            case 'radio':
                return ['equals', 'not_equals', 'is_empty', 'is_not_empty'];
            case 'multiselect':
            case 'array':
                return ['contains', 'not_contains', 'is_empty', 'is_not_empty'];
            default:
                return ['equals', 'not_equals', 'is_empty', 'is_not_empty'];
        }
    }, []);

    // Get human-readable operator label
    const getOperatorLabel = (operator: ConditionOperator | string): string => {
        const labels: Record<string, string> = {
            'equals': 'Equals',
            'not_equals': 'Not Equals',
            'greater_than': 'Greater Than',
            'less_than': 'Less Than',
            'greater_than_or_equal': 'Greater Than or Equal',
            'less_than_or_equal': 'Less Than or Equal',
            'contains': 'Contains',
            'not_contains': 'Not Contains',
            'is_empty': 'Is Empty',
            'is_not_empty': 'Is Not Empty',
        };
        return labels[operator] || operator;
    };

    // Add a new condition to a group
    const addCondition = useCallback((groupIndex: number) => {
        setConditionalData(prev => {
            const newGroups = [...prev.groups];
            newGroups[groupIndex].conditions.push({
                field: '',
                operator: 'equals',
                value: '',
            });
            return { groups: newGroups };
        });
    }, []);

    // Remove a condition from a group
    const removeCondition = useCallback((groupIndex: number, conditionIndex: number) => {
        setConditionalData(prev => {
            const newGroups = [...prev.groups];
            newGroups[groupIndex].conditions.splice(conditionIndex, 1);
            
            // Remove group if it has no conditions
            if (newGroups[groupIndex].conditions.length === 0) {
                newGroups.splice(groupIndex, 1);
            }
            
            // Ensure at least one group exists
            if (newGroups.length === 0) {
                newGroups.push({ conditions: [{ field: '', operator: 'equals', value: '' }] });
            }
            
            return { groups: newGroups };
        });
    }, []);

    // Add a new OR group
    const addOrGroup = useCallback(() => {
        setConditionalData(prev => ({
            groups: [
                ...prev.groups,
                { conditions: [{ field: '', operator: 'equals', value: '' }] },
            ],
        }));
    }, []);

    // Remove an OR group
    const removeOrGroup = useCallback((groupIndex: number) => {
        setConditionalData(prev => {
            const newGroups = [...prev.groups];
            newGroups.splice(groupIndex, 1);
            
            // Ensure at least one group exists
            if (newGroups.length === 0) {
                newGroups.push({ conditions: [{ field: '', operator: 'equals', value: '' }] });
            }
            
            return { groups: newGroups };
        });
    }, []);

    // Update a condition
    const updateCondition = useCallback((
        groupIndex: number,
        conditionIndex: number,
        field: keyof Condition,
        value: any
    ) => {
        setConditionalData(prev => {
            const newGroups = [...prev.groups];
            newGroups[groupIndex].conditions[conditionIndex] = {
                ...newGroups[groupIndex].conditions[conditionIndex],
                [field]: value,
            };
            return { groups: newGroups };
        });
    }, []);

    // Validate conditionals before saving
    const validateConditionals = useCallback(() => {
        const errors: string[] = [];
        
        conditionalData.groups.forEach((group, groupIndex) => {
            group.conditions.forEach((condition, conditionIndex) => {
                const ruleNum = conditionalData.groups.length > 1 
                    ? `Rule ${groupIndex + 1}, Condition ${conditionIndex + 1}`
                    : `Condition ${conditionIndex + 1}`;
                
                // Check if field is selected
                if (!condition.field || condition.field.trim() === '') {
                    errors.push(`${ruleNum}: Please select a field`);
                }
                
                // Check if operator is selected
                if (!condition.operator || condition.operator.trim() === '') {
                    errors.push(`${ruleNum}: Please select an operator`);
                }
                
                // Check if value is provided (not needed for is_empty/is_not_empty)
                const operatorNeedsValue = !['is_empty', 'is_not_empty'].includes(condition.operator);
                if (operatorNeedsValue && (!condition.value || String(condition.value).trim() === '')) {
                    errors.push(`${ruleNum}: Please enter a value`);
                }
            });
        });
        
        return errors;
    }, [conditionalData]);

    // Save conditionals to node
    const handleSave = useCallback(() => {
        if (!selectedNode) return;

        // Validate before saving
        const errors = validateConditionals();
        
        if (errors.length > 0) {
            // Show first error as toast
            toast.error(errors[0], {
                description: errors.length > 1 
                    ? `${errors.length - 1} more validation error(s)` 
                    : undefined
            });
            return;
        }

        setNodes((nodes) =>
            nodes.map((node) =>
                node.id === selectedNode.id
                    ? { ...node, data: { ...node.data, conditionals: conditionalData } }
                    : node
            )
        );
        
        toast.success('Conditionals saved successfully');
        onClose();
    }, [selectedNode, conditionalData, setNodes, onClose, validateConditionals]);

    // Clear conditionals from node
    const handleClear = useCallback(() => {
        if (!selectedNode) return;

        setNodes((nodes) =>
            nodes.map((node) =>
                node.id === selectedNode.id
                    ? { ...node, data: { ...node.data, conditionals: undefined } }
                    : node
            )
        );
        onClose();
    }, [selectedNode, setNodes, onClose]);

    // Don't render if panel is closed or no node selected
    if (!isOpen || !selectedNode || !conditionalsConfig) {
        return null;
    }

    const panelContent = (
        <>
            {/* Backdrop overlay */}
            <div
                className={cn(
                    'fixed inset-0 bg-black/20 transition-opacity z-40',
                    isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
                )}
                onClick={onClose}
            />

            {/* Side Panel */}
            <div
                className={cn(
                    'fixed top-0 right-0 h-full bg-background border-l border-border shadow-2xl z-40',
                    'transition-transform duration-300 ease-in-out',
                    'flex flex-col',
                    'w-full sm:w-[520px] lg:w-[600px]',
                    isOpen ? 'translate-x-0' : 'translate-x-full'
                )}
            >
                {/* Panel Header */}
                <div className="flex-shrink-0 border-b border-border bg-muted/30">
                    <div className="px-6 py-4">
                        <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-3">
                                {/* Icon */}
                                <div className="rounded-lg p-2 flex-shrink-0 bg-gradient-to-br from-purple-500 to-pink-600">
                                    <Workflow className="h-5 w-5 text-white" />
                                </div>

                                {/* Title */}
                                <div>
                                    <h2 className="text-lg font-semibold text-foreground">
                                        Configure Conditionals
                                    </h2>
                                    <p className="text-sm text-muted-foreground">
                                        {String(selectedNode.data.label || selectedNode.data.nodeType)}
                                    </p>
                                </div>
                            </div>

                            {/* Close button */}
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={onClose}
                                className="h-8 w-8 p-0 rounded-full"
                            >
                                <X className="h-4 w-4" />
                            </Button>
                        </div>

                        {/* Breadcrumb */}
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <span>Workflow</span>
                            <ChevronRight className="h-3 w-3" />
                            <span>{String(selectedNode.data.nodeType)}</span>
                            <ChevronRight className="h-3 w-3" />
                            <span className="text-foreground font-medium">Conditionals</span>
                        </div>
                    </div>
                </div>

                {/* Panel Content - Scrollable */}
                <ScrollArea className="flex-1">
                    <div className="px-6 py-6 space-y-4">
                        {/* Description */}
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                            <p className="text-sm text-blue-900">
                                Set up conditional branching rules. The node will evaluate these conditions and route to <strong>Yes</strong> or <strong>No</strong> paths accordingly.
                            </p>
                        </div>

                        {/* OR Groups */}
                        <div className="space-y-4">
                            {conditionalData.groups.map((group, groupIndex) => (
                                <div key={groupIndex}>
                                    {/* OR Group Header */}
                                    {groupIndex > 0 && (
                                        <div className="flex items-center justify-center my-4">
                                            <div className="flex-1 border-t border-border" />
                                            <span className="px-3 text-xs font-semibold text-muted-foreground bg-background">
                                                OR
                                            </span>
                                            <div className="flex-1 border-t border-border" />
                                        </div>
                                    )}

                                    {/* Group Container */}
                                    <div className="border border-border rounded-lg p-4 space-y-3 bg-muted/20">
                                        {/* Group Title */}
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm font-medium">
                                                {groupIndex === 0 ? 'Only continue if' : 'Or continue if'}
                                            </span>
                                            {conditionalData.groups.length > 1 && (
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => removeOrGroup(groupIndex)}
                                                    className="h-7 text-xs"
                                                >
                                                    <Trash2 className="h-3 w-3 mr-1" />
                                                    Remove rule
                                                </Button>
                                            )}
                                        </div>

                                        {/* AND Conditions */}
                                        {group.conditions.map((condition, conditionIndex) => (
                                            <div key={conditionIndex} className="space-y-2">
                                                {/* AND Label */}
                                                {conditionIndex > 0 && (
                                                    <div className="flex items-center gap-2 pl-2">
                                                        <span className="text-xs font-medium text-muted-foreground">AND</span>
                                                    </div>
                                                )}

                                                {/* Condition Row */}
                                                <div className="flex gap-2 items-start">
                                                    {/* Field Selector or Input (for dynamic conditions) */}
                                                    {conditionalsConfig.fields && conditionalsConfig.fields.length > 0 ? (
                                                        <Select
                                                            value={condition.field}
                                                            onValueChange={(value) => updateCondition(groupIndex, conditionIndex, 'field', value)}
                                                        >
                                                            <SelectTrigger className="flex-1 h-9 text-sm">
                                                                <SelectValue placeholder="Choose field..." />
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                {conditionalsConfig.fields.map((field) => (
                                                                    <SelectItem key={field.key} value={field.key}>
                                                                        {field.label}
                                                                    </SelectItem>
                                                                ))}
                                                            </SelectContent>
                                                        </Select>
                                                    ) : (
                                                        <Input
                                                            placeholder="Field name..."
                                                            value={condition.field}
                                                            onChange={(e) => updateCondition(groupIndex, conditionIndex, 'field', e.target.value)}
                                                            className="flex-1 h-9 text-sm"
                                                        />
                                                    )}

                                                    {/* Operator Selector */}
                                                    <Select
                                                        value={condition.operator}
                                                        onValueChange={(value) => updateCondition(groupIndex, conditionIndex, 'operator', value)}
                                                    >
                                                        <SelectTrigger className="flex-1 h-9 text-sm">
                                                            <SelectValue placeholder="Choose condition..." />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            {getOperatorsForField(
                                                                conditionalsConfig.fields?.find(f => f.key === condition.field)
                                                            ).map((op) => (
                                                                <SelectItem key={op} value={op}>
                                                                    {getOperatorLabel(op)}
                                                                </SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>

                                                    {/* Value Input */}
                                                    {!['is_empty', 'is_not_empty'].includes(condition.operator) && (
                                                        <Input
                                                            placeholder="Enter text or insert data..."
                                                            value={condition.value}
                                                            onChange={(e) => updateCondition(groupIndex, conditionIndex, 'value', e.target.value)}
                                                            className="flex-1 h-9 text-sm"
                                                        />
                                                    )}

                                                    {/* Add/Remove Buttons */}
                                                    <div className="flex gap-1">
                                                        {conditionIndex === group.conditions.length - 1 && conditionalsConfig.allowMultipleAnds && (
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                onClick={() => addCondition(groupIndex)}
                                                                className="h-9 w-9 p-0"
                                                                title="Add AND condition"
                                                            >
                                                                <Plus className="h-4 w-4" />
                                                            </Button>
                                                        )}
                                                        {group.conditions.length > 1 && (
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                onClick={() => removeCondition(groupIndex, conditionIndex)}
                                                                className="h-9 w-9 p-0"
                                                                title="Remove condition"
                                                            >
                                                                <Trash2 className="h-4 w-4 text-destructive" />
                                                            </Button>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}

                                        {/* Add AND Button */}
                                        {conditionalsConfig.allowMultipleAnds && group.conditions.length > 0 && (
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => addCondition(groupIndex)}
                                                className="h-8 text-xs w-full"
                                            >
                                                <Plus className="h-3 w-3 mr-1" />
                                                And
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Add OR Group Button */}
                        {conditionalsConfig.allowMultipleOrs && (
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={addOrGroup}
                                className="h-9 text-sm w-full"
                            >
                                <Plus className="h-4 w-4 mr-1" />
                                Add &quot;Or&quot; rule group
                            </Button>
                        )}
                    </div>
                </ScrollArea>

                {/* Panel Footer */}
                <div className="flex-shrink-0 border-t border-border bg-background px-6 py-4">
                    <div className="flex gap-3">
                        <Button
                            variant="outline"
                            onClick={onClose}
                            className="flex-1 h-9 text-sm"
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="outline"
                            onClick={handleClear}
                            className="h-9 text-sm"
                        >
                            Clear
                        </Button>
                        <Button
                            onClick={handleSave}
                            className="flex-1 h-9 text-sm"
                        >
                            Save Conditionals
                        </Button>
                    </div>
                </div>
            </div>
        </>
    );

    // Render using portal
    if (typeof document !== 'undefined') {
        return createPortal(panelContent, document.body);
    }

    return null;
}

