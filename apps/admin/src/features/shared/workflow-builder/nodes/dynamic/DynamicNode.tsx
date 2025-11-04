import { memo, useCallback, useState, useMemo } from 'react';
import { useReactFlow, NodeResizer, useNodes, useEdges, getOutgoers, type Node as ReactFlowNode } from '@xyflow/react';
import { cn } from '@synteraiq/design-system';
import { Copy, Workflow } from 'lucide-react';
import { DynamicNodeProps } from './dynamic-node.types';
import { useWorkflowSchemaContext } from '../../providers/use-workflow-schema-context';
import { SchemaHandle } from '../../ui/SchemaHandle/SchemaHandle';
import { useNodeDimensions } from '../../hooks/use-node-dimensions';
import { NodeConfigDialog } from '../../ui/NodeConfigDialog/NodeConfigDialog';
import { DynamicForm } from '../../ui/DynamicForm/DynamicForm';
import { DynamicNodeContent } from '../../ui/DynamicNodeContent/DynamicNodeContent';
import { DynamicIcon } from '../../ui/DynamicIcon/DynamicIcon';
import { NodeOptionsMenu } from '../../ui/NodeOptionsMenu';
import { AddNodeButton } from '../../ui/AddNodeButton/AddNodeButton';
import { NodeExecutionIndicator } from '../../ui/NodeExecutionIndicator/NodeExecutionIndicator';
import { ManualTriggerButton } from '../../ui/ManualTriggerButton/ManualTriggerButton';
import { useNodeDeletion } from '../../hooks/use-node-deletion';
import { NodePosition, NodeExecutionData } from '../../model/workflow-schema.types';
import { getConstraintValue, getDeletableConstraintValue } from '../../model/workflow-constants';
import { getExecutionBorderClass } from '../../utils/execution-utils';
import {
    getNodeStyleClasses,
    getHeaderConfig,
    getContentFields,
} from '../../utils/node-utils';
import { validateNodeData } from '../../utils/workflow-validation';

/**
 * DynamicNode - A universal schema-driven node component
 * 
 * All configuration comes from the workflow schema:
 * - Visual styling (background, border, shadow, hover)
 * - Behavior (draggable, resizable, deletable)
 * - Header (icon, colors, delete button)
 * - Content (dynamic field mappings)
 * - Configuration form (dataSchema)
 * 
 * This single component can represent many different node types
 * by reading their configuration from the schema.
 * 
 * @example
 * ```tsx
 * // In workflow config:
 * esign: {
 *   type: 'esign',
 *   style: { background: 'bg-purple-50', ... },
 *   header: { icon: 'FileSignature', ... },
 *   content: { fields: [...] },
 *   config: { dataSchema: {...} },
 *   ...
 * }
 * 
 * // In nodeTypes:
 * const nodeTypes = { esign: DynamicNode };
 * 
 * // Node data must include nodeType:
 * { nodeType: 'esign', label: 'Sign Document', ... }
 * ```
 */
export const DynamicNode = memo(({ data, id, selected }: DynamicNodeProps) => {
    const [dialogOpen, setDialogOpen] = useState(false);
    const { setNodes, getEdges } = useReactFlow();
    const { schema, getHandlesForNode, getHandlesForNodeInstance, getConfigDataSchema, readonly, onNodeActions, onSelectNode, onNodeClick, onManualTrigger, addNode, openConditionalPanel } = useWorkflowSchemaContext();
    const dataSchema = getConfigDataSchema(data.nodeType);
    const dimensionClasses = useNodeDimensions(data.nodeType, id);

    // Get all schema-driven configuration
    const styleClasses = getNodeStyleClasses(schema, data.nodeType);
    const headerConfig = getHeaderConfig(schema, data.nodeType);
    const nodeSchema = schema?.nodeSchemas[data.nodeType];
    const resizable = getConstraintValue('resizable', nodeSchema, schema);
    const contentFields = getContentFields(schema, data.nodeType);

    // Get reactive nodes and edges arrays
    const nodes = useNodes();
    const edges = useEdges();

    // Get current node object
    const currentNode = useMemo(() => nodes.find(n => n.id === id), [nodes, id]);

    // Get handles - use instance-aware method to support conditional branching
    const handles = useMemo(() => {
        if (currentNode) {
            return getHandlesForNodeInstance(currentNode);
        }
        return getHandlesForNode(data.nodeType);
    }, [currentNode, getHandlesForNodeInstance, getHandlesForNode, data.nodeType]);

    // Validate node data (only in builder mode, not execution view)
    const isValid = useMemo(() => {
        if (!currentNode || !schema || readonly) return true;
        return validateNodeData(currentNode, schema);
    }, [currentNode, schema, readonly]);

    // Check if canAdd is enabled
    const canAdd = getConstraintValue('canAdd', nodeSchema, schema);

    // Check if this node has conditionals configured
    const hasConditionals = !!currentNode?.data.conditionals;

    // Check for outgoing connections - different logic for conditional vs non-conditional nodes
    const hasOutgoingConnections = useMemo(() => {
        if (!currentNode) return false;
        return getOutgoers(currentNode, nodes, edges).length > 0;
    }, [currentNode, nodes, edges]);

    // For conditional nodes, check each handle separately
    const hasTrueConnection = useMemo(() => {
        if (!currentNode || !hasConditionals) return false;
        return edges.some(edge => 
            edge.source === currentNode.id && 
            edge.sourceHandle?.includes('-true')
        );
    }, [currentNode, edges, hasConditionals]);

    const hasFalseConnection = useMemo(() => {
        if (!currentNode || !hasConditionals) return false;
        return edges.some(edge => 
            edge.source === currentNode.id && 
            edge.sourceHandle?.includes('-false')
        );
    }, [currentNode, edges, hasConditionals]);

    // Show add button logic
    const showAddButton = canAdd && !hasOutgoingConnections && !readonly && !hasConditionals;
    const showTrueAddButton = canAdd && !hasTrueConnection && !readonly && hasConditionals;
    const showFalseAddButton = canAdd && !hasFalseConnection && !readonly && hasConditionals;

    // Find the source handles for node creation
    const sourceHandle = useMemo(() => {
        return handles.find(h => h.type === 'source' && !h.id.includes('-true') && !h.id.includes('-false'));
    }, [handles]);

    const trueSourceHandle = useMemo(() => {
        return handles.find(h => h.type === 'source' && h.id.includes('-true'));
    }, [handles]);

    const falseSourceHandle = useMemo(() => {
        return handles.find(h => h.type === 'source' && h.id.includes('-false'));
    }, [handles]);

    // Get parent's blocked children types if this node is inside a parent
    const parentBlockedTypes = useMemo(() => {
        if (!currentNode?.parentId) return [];
        const parentNode = nodes.find(n => n.id === currentNode.parentId);
        if (!parentNode || !parentNode.data?.nodeType) return [];
        const parentNodeType = String(parentNode.data.nodeType);
        const parentSchema = schema?.nodeSchemas[parentNodeType];
        return parentSchema?.constraints?.blockedChildrenTypes || [];
    }, [currentNode, nodes, schema]);

    // Create node using context method
    const createNode = useCallback((nodeType: string, initialData?: Record<string, unknown>) => {
        if (!sourceHandle) {
            console.error('[DynamicNode] No source handle found');
            return;
        }
        addNode(nodeType, {
            sourceNodeId: id,
            sourceHandleId: sourceHandle.id,
            initialData,
        });
    }, [id, sourceHandle, addNode]);

    // Create node from True handle
    const createNodeFromTrue = useCallback((nodeType: string, initialData?: Record<string, unknown>) => {
        if (!trueSourceHandle) {
            console.error('[DynamicNode] No true source handle found');
            return;
        }
        addNode(nodeType, {
            sourceNodeId: id,
            sourceHandleId: trueSourceHandle.id,
            initialData,
        });
    }, [id, trueSourceHandle, addNode]);

    // Create node from False handle
    const createNodeFromFalse = useCallback((nodeType: string, initialData?: Record<string, unknown>) => {
        if (!falseSourceHandle) {
            console.error('[DynamicNode] No false source handle found');
            return;
        }
        addNode(nodeType, {
            sourceNodeId: id,
            sourceHandleId: falseSourceHandle.id,
            initialData,
        });
    }, [id, falseSourceHandle, addNode]);

    // Use node deletion hook
    const { deleteNode } = useNodeDeletion();

    /**
     * Handle form save from the configuration dialog
     */
    const handleSave = useCallback((formData: Record<string, unknown>) => {
        setNodes((nds) =>
            nds.map((n) =>
                n.id === id ? { ...n, data: { ...n.data, ...formData } } : n
            )
        );
        setDialogOpen(false);
    }, [id, setNodes]);

    /**
     * Handle node deletion with edge remapping
     */
    const handleDelete = useCallback(() => {
        deleteNode(id);
    }, [id, deleteNode]);

    /**
     * Handle node duplication - creates a copy connected to the source node
     */
    const handleDuplicate = useCallback(() => {
        if (!currentNode) return;

        // Prepare cleaned data - preserve all configuration except execution/ID fields
        const cleanedData = { ...data };
        delete cleanedData.executionStatus;
        delete cleanedData.executionLabel;
        delete cleanedData.executionVariant;
        delete cleanedData.executionContent;
        delete cleanedData.executionTooltip;
        delete cleanedData.executionError;
        delete cleanedData.executionData;

        // Use the node creation hook with preserved data
        createNode(data.nodeType, cleanedData);
    }, [currentNode, data, createNode]);

    // Calculate if node can be deleted based on connections
    const deletableConstraint = getDeletableConstraintValue(nodeSchema, schema);

    let canShowDelete = false;
    let isDeleteDisabled = false;
    let deleteDisabledReason: string | undefined;

    if (deletableConstraint === "true") {
        canShowDelete = true;
    } else if (deletableConstraint === "if-disconnected") {
        canShowDelete = true; // Show button always
        if (hasOutgoingConnections) {
            isDeleteDisabled = true;
            deleteDisabledReason = "Cannot delete node with outgoing connections";
        }
    }
    // if deletableConstraint === "false", canShowDelete remains false

    // Check if node is duplicable from schema config
    const canDuplicate = getConstraintValue('canDuplicate', nodeSchema, schema);

    // Get execution status from node data
    const executionNodeData = data as NodeExecutionData;
    const executionStatus = executionNodeData.executionStatus;
    const executionLabel = executionNodeData.executionLabel;
    const executionVariant = executionNodeData.executionVariant;
    const executionContent = executionNodeData.executionContent;
    const executionTooltip = executionNodeData.executionTooltip;
    const executionError = executionNodeData.executionError;
    const proposalExecutionData = executionNodeData.executionData; // The proposal/approval context

    // Get execution-based border styling
    const executionBorderClass = getExecutionBorderClass(executionStatus);

    // Compute executable actions from callback with execution data
    const executableActions = useMemo(() => {
        const actions = [];

        // Add "Configure/Edit Conditionals" action (only in builder mode and if conditionals are configured)
        if (!readonly && currentNode && nodeSchema?.conditionals && openConditionalPanel) {
            const hasConditionals = !!currentNode.data.conditionals;
            
            // Check if this node has any outgoing connections
            const hasOutgoingConnections = edges.some(edge => edge.source === id);
            
            actions.push({
                label: hasConditionals ? 'Edit Conditionals' : 'Configure Conditionals',
                icon: <Workflow className="h-4 w-4" />,
                onClick: () => openConditionalPanel(id),
                variant: 'default' as const,
                disabled: hasOutgoingConnections,
                disabledReason: hasOutgoingConnections 
                    ? 'Remove all outgoing connections to configure conditionals' 
                    : undefined,
            });
        }

        // Add duplicate action (only in builder mode and if allowed)
        if (!readonly && currentNode && canDuplicate) {
            actions.push({
                label: 'Duplicate',
                icon: <Copy className="h-4 w-4" />,
                onClick: handleDuplicate,
                variant: 'default' as const,
            });
        }

        // Add custom actions from callback (for execution view)
        if (onNodeActions && currentNode) {
            actions.push(...onNodeActions(currentNode, proposalExecutionData));
        }

        return actions;
    }, [onNodeActions, currentNode, proposalExecutionData, readonly, handleDuplicate, canDuplicate, nodeSchema, openConditionalPanel, id, edges]);

    /**
     * Handle form cancel
     */
    const handleCancel = useCallback(() => {
        setDialogOpen(false);
    }, []);

    /**
     * Handle node click - use context callback if available, otherwise open dialog
     */
    const handleNodeClick = useCallback(() => {
        console.log('[DynamicNode] Click detected:', {
            nodeId: id,
            nodeType: data.nodeType,
            hasOnNodeClick: !!onNodeClick,
            hasCurrentNode: !!currentNode,
            readonly,
            hasDataSchema: !!dataSchema
        });

        // Use context onNodeClick if available (for side panel UX)
        if (onNodeClick && currentNode) {
            console.log('[DynamicNode] Calling onNodeClick from context');
            onNodeClick(currentNode);
            return;
        }

        // Fallback: For 'role' nodes with onSelectNode defined, call the callback
        if (data.nodeType === 'role' && onSelectNode && currentNode && readonly) {
            console.log('[DynamicNode] Calling onSelectNode for role node');
            onSelectNode(currentNode, proposalExecutionData);
            return;
        }

        // Otherwise, open config dialog if available and not readonly (legacy behavior)
        if (dataSchema && !readonly) {
            console.log('[DynamicNode] Opening config dialog (legacy)');
            setDialogOpen(true);
        } else {
            console.log('[DynamicNode] No action taken - missing dataSchema or in readonly mode');
        }
    }, [onNodeClick, currentNode, data.nodeType, onSelectNode, proposalExecutionData, dataSchema, readonly, id]);

    // Extract offsets from handle styles for dynamic button positioning
    const getTrueOffset = () => trueSourceHandle?.style?.offset || { x: 0, y: 0 };
    const getFalseOffset = () => falseSourceHandle?.style?.offset || { x: 0, y: 0 };

    return (
        <>
            {/* Main Node Container */}
            <div
                className={cn(
                    styleClasses.background,
                    styleClasses.border,
                    styleClasses.borderRadius,
                    styleClasses.shadow,
                    styleClasses.hover,
                    'transition-all cursor-pointer relative',
                    resizable ? 'h-full w-full' : dimensionClasses,
                    // Apply execution status border if present
                    executionBorderClass,
                    // Apply error border if validation fails (only in builder mode)
                    !readonly && !isValid && '!border-2 !border-red-500 !shadow-lg !shadow-red-500/20'
                )}
                onClick={handleNodeClick}
            >
                {/* Resizer if enabled in schema */}
                {resizable && (
                    <NodeResizer
                        color="hsl(var(--primary))"
                        isVisible={selected}
                        minWidth={200}
                        minHeight={100}
                    />
                )}

                {/* Node content */}
                <div className="p-3 h-full flex flex-col justify-center">
                    {/* Header with icon, label, and options menu */}
                    <div className="flex items-center justify-between gap-2 mb-2">
                        <div className="flex items-center gap-2 flex-1 min-w-0">
                            {/* Dynamic icon from schema */}
                            {headerConfig.icon && (
                                <div className={cn(
                                    'rounded-full p-1.5 flex-shrink-0',
                                    headerConfig.iconBackground
                                )}>
                                    <DynamicIcon
                                        name={headerConfig.icon}
                                        className={cn('h-3.5 w-3.5', headerConfig.iconColor)}
                                    />
                                </div>
                            )}
                            <h3 className={cn(
                                'text-sm font-semibold line-clamp-1',
                                headerConfig.textColor
                            )}>
                                {data.label}
                            </h3>
                        </div>

                        {/* Options menu with delete */}
                        <NodeOptionsMenu
                            onDelete={handleDelete}
                            isDeletable={canShowDelete && !readonly}
                            isDeleteDisabled={isDeleteDisabled}
                            deleteDisabledReason={deleteDisabledReason}
                            deleteLabel="Delete node"
                            customActions={executableActions}
                        />
                    </div>

                    {/* Dynamic content based on field mappings */}
                    {contentFields.length > 0 ? (
                        <div className="pl-7">
                            <DynamicNodeContent data={data} fields={contentFields} />
                            {/* Manual trigger button - shown only for manual trigger nodes */}
                            {data.nodeType === 'manualTrigger' && !readonly && (
                                <ManualTriggerButton
                                    nodeData={data}
                                    onManualTrigger={onManualTrigger}
                                />
                            )}
                        </div>
                    ) : (
                        <div className="text-xs text-muted-foreground pl-7 italic">
                            {dataSchema ? 'Click to configure' : 'No configuration available'}
                            {/* Manual trigger button - shown even when no content fields */}
                            {data.nodeType === 'manualTrigger' && !readonly && (
                                <div className="mt-2">
                                    <ManualTriggerButton
                                        nodeData={data}
                                        onManualTrigger={onManualTrigger}
                                    />
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Schema-driven connection handles */}
                {handles.map(handle => (
                    <SchemaHandle
                        key={handle.id}
                        handleSchema={handle}
                    />
                ))}

                {/* Execution Status Indicator - shows status badge and error overlay */}
                {executionStatus && (
                    <NodeExecutionIndicator
                        status={executionStatus}
                        label={executionLabel}
                        variant={executionVariant}
                        content={executionContent}
                        tooltip={executionTooltip}
                        error={executionError}
                        compact
                        isGroupNode={false}
                    />
                )}
            </div>

            {/* Add Node Button - position depends on layout direction */}
            {showAddButton && sourceHandle && (
                <div
                    style={{
                        position: 'absolute',
                        ...(sourceHandle.position === 'bottom' ? {
                            left: '50%',
                            bottom: '-24px',
                            transform: 'translateX(-50%)',
                        } : {
                            right: '-24px',
                            top: '50%',
                            transform: 'translateY(-50%)',
                        }),
                        pointerEvents: 'all',
                    }}
                    className="nodrag nopan"
                >
                    <AddNodeButton
                        allowedNodeTypes={sourceHandle.connection?.allowedNodeTypes}
                        blockedNodeTypes={[
                            ...(sourceHandle.connection?.blockedNodeTypes || []),
                            ...parentBlockedTypes
                        ]}
                        onNodeSelect={createNode}
                        closeOnSelect={true}
                        blockedNodeCategories={['Triggers']}
                    />
                </div>
            )}

            {/* Conditional Add Buttons - True and False branches */}
            {showTrueAddButton && trueSourceHandle && (
                <div
                    style={{
                        position: 'absolute',
                        ...(trueSourceHandle.position === 'bottom' ? {
                            // Vertical: center on handle, push further down below label
                            left: `calc(50% + ${getTrueOffset().x}px)`,
                            bottom: '-52px',  // Further down to be below label
                            transform: 'translateX(-50%)',
                        } : {
                            // Horizontal: push further right in front of label
                            right: '-52px',  // Further right to be in front of label
                            top: `calc(50% + ${getTrueOffset().y}px)`,
                            transform: 'translateY(-50%)',
                        }),
                        pointerEvents: 'all',
                    }}
                    className="nodrag nopan"
                >
                    <AddNodeButton
                        allowedNodeTypes={trueSourceHandle.connection?.allowedNodeTypes}
                        blockedNodeTypes={[
                            ...(trueSourceHandle.connection?.blockedNodeTypes || []),
                            ...parentBlockedTypes
                        ]}
                        onNodeSelect={createNodeFromTrue}
                        closeOnSelect={true}
                        blockedNodeCategories={['Triggers']}
                    />
                </div>
            )}

            {showFalseAddButton && falseSourceHandle && (
                <div
                    style={{
                        position: 'absolute',
                        ...(falseSourceHandle.position === 'bottom' ? {
                            // Vertical: center on handle, push further down below label
                            left: `calc(50% + ${getFalseOffset().x}px)`,
                            bottom: '-52px',  // Further down to be below label
                            transform: 'translateX(-50%)',
                        } : {
                            // Horizontal: push further right in front of label
                            right: '-52px',  // Further right to be in front of label
                            top: `calc(50% + ${getFalseOffset().y}px)`,
                            transform: 'translateY(-50%)',
                        }),
                        pointerEvents: 'all',
                    }}
                    className="nodrag nopan"
                >
                    <AddNodeButton
                        allowedNodeTypes={falseSourceHandle.connection?.allowedNodeTypes}
                        blockedNodeTypes={[
                            ...(falseSourceHandle.connection?.blockedNodeTypes || []),
                            ...parentBlockedTypes
                        ]}
                        onNodeSelect={createNodeFromFalse}
                        closeOnSelect={true}
                        blockedNodeCategories={['Triggers']}
                    />
                </div>
            )}

            {/* Config Dialog with Dynamic Form */}
            {dataSchema && (
                <NodeConfigDialog
                    open={dialogOpen}
                    onOpenChange={setDialogOpen}
                    title={`Configure ${data.label}`}
                    description="Configure the node properties"
                    content={
                        <DynamicForm
                            dataSchema={dataSchema}
                            initialData={data}
                            onSave={handleSave}
                            onCancel={handleCancel}
                        />
                    }
                />
            )}
        </>
    );
});

DynamicNode.displayName = 'DynamicNode';

