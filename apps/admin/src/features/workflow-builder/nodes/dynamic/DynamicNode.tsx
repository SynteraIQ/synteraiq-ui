import { memo, useCallback, useState, useMemo } from 'react';
import { useReactFlow, NodeResizer, useNodes, useEdges, getOutgoers } from '@xyflow/react';
import { cn } from '@synteraiq/design-system';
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
import { useNodeCreation } from '../../hooks/use-node-creation';
import { useNodeDeletion } from '../../hooks/use-node-deletion';
import { NodePosition, NodeExecutionData } from '../../model/workflow-schema.types';
import { getConstraintValue } from '../../model/workflow-constants';
import { getExecutionBorderClass } from '../../utils/execution-utils';
import {
    getNodeStyleClasses,
    getHeaderConfig,
    getContentFields,
} from '../../utils/node-utils';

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
    const { schema, getHandlesForNode, getConfigDataSchema, readonly, onNodeActions, onSelectNode } = useWorkflowSchemaContext();
    const handles = getHandlesForNode(data.nodeType);
    const dataSchema = getConfigDataSchema(data.nodeType);
    const dimensionClasses = useNodeDimensions(data.nodeType, id);

    // Get all schema-driven configuration
    const styleClasses = getNodeStyleClasses(schema, data.nodeType);
    const headerConfig = getHeaderConfig(schema, data.nodeType);
    const nodeSchema = schema?.nodeSchemas[data.nodeType];
    const resizable = getConstraintValue('resizable', nodeSchema, schema);
    const contentFields = getContentFields(schema, data.nodeType);

    // Check if canAdd is enabled and node has no outgoing connections
    const canAdd = getConstraintValue('canAdd', nodeSchema, schema);

    // Get reactive nodes and edges arrays
    const nodes = useNodes();
    const edges = useEdges();

    // Get current node object
    const currentNode = useMemo(() => nodes.find(n => n.id === id), [nodes, id]);

    // Check for outgoing connections using getOutgoers utility
    const hasOutgoingConnections = currentNode
        ? getOutgoers(currentNode, nodes, edges).length > 0
        : false;
    const showAddButton = canAdd && !hasOutgoingConnections && !readonly;

    // Find the bottom source handle for node creation
    const bottomSourceHandle = useMemo(() => {
        return handles.find(h => h.type === 'source' && h.position === NodePosition.Bottom);
    }, [handles]);

    // Use node creation hook for the bottom handle
    const { createNode } = useNodeCreation(id, bottomSourceHandle?.id || '');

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

    // Check if node is deletable from header config
    const isDeletable = getConstraintValue('deletable', nodeSchema, schema);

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
        if (!onNodeActions || !currentNode) return [];
        return onNodeActions(currentNode, proposalExecutionData);
    }, [onNodeActions, currentNode, proposalExecutionData]);

    /**
     * Handle form cancel
     */
    const handleCancel = useCallback(() => {
        setDialogOpen(false);
    }, []);

    /**
     * Handle node click - either call onSelectNode for 'role' nodes or open config dialog
     */
    const handleNodeClick = useCallback(() => {
        // For 'role' nodes with onSelectNode defined, call the callback
        if (data.nodeType === 'role' && onSelectNode && currentNode && readonly) {
            onSelectNode(currentNode, proposalExecutionData);
            return;
        }

        // Otherwise, open config dialog if available and not readonly
        if (dataSchema && !readonly) {
            setDialogOpen(true);
        }
    }, [data.nodeType, onSelectNode, currentNode, proposalExecutionData, dataSchema, readonly]);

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
                    executionBorderClass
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
                            isDeletable={isDeletable && !readonly}
                            deleteLabel="Delete node"
                            customActions={executableActions}
                        />
                    </div>

                    {/* Dynamic content based on field mappings */}
                    {contentFields.length > 0 ? (
                        <div className="pl-7">
                            <DynamicNodeContent data={data} fields={contentFields} />
                        </div>
                    ) : (
                        <div className="text-xs text-muted-foreground pl-7 italic">
                            {dataSchema ? 'Click to configure' : 'No configuration available'}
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

            {/* Add Node Button - shown below unconnected nodes */}
            {showAddButton && bottomSourceHandle && (
                <div
                    style={{
                        position: 'absolute',
                        left: '50%',
                        bottom: '-24px',
                        transform: 'translateX(-50%)',
                        pointerEvents: 'all',
                    }}
                    className="nodrag nopan"
                >
                    <AddNodeButton
                        allowedNodeTypes={bottomSourceHandle.connection?.allowedNodeTypes}
                        blockedNodeTypes={bottomSourceHandle.connection?.blockedNodeTypes}
                        onNodeSelect={createNode}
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

