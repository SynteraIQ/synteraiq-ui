import { Button, cn, Input } from '@synteraiq/design-system';
import { useReactFlow, getOutgoers, useNodes, useEdges } from '@xyflow/react';
import { Check, Grid, Pencil } from 'lucide-react';
import { memo, useCallback, useState, useMemo } from 'react';
import { useNodeDeletion } from '../../hooks/use-node-deletion';
import { getDeletableConstraintValue, getConstraintValue } from '../../model/workflow-constants';
import { NodeExecutionData } from '../../model/workflow-schema.types';
import { useWorkflowSchemaContext } from '../../providers/use-workflow-schema-context';
import { AddNodeButton } from '../../ui/AddNodeButton/AddNodeButton';
import { NodeExecutionIndicator } from '../../ui/NodeExecutionIndicator/NodeExecutionIndicator';
import { NodeOptionsMenu } from '../../ui/NodeOptionsMenu';
import { SchemaHandle } from '../../ui/SchemaHandle/SchemaHandle';
import { getExecutionBorderClass } from '../../utils/execution-utils';
import { DynamicGroupNodeProps } from './dynamic-group-node.types';

/**
 * DynamicGroupNode - A group node component for sequential execution
 *
 * Features:
 * - Visual container for grouping nodes
 * - Can contain approval nodes and other child nodes
 * - Uses schema-driven handles from workflow schema store
 * - Solid border with ArrowDown icon styling
 */
export const DynamicGroupNode = memo(({ data, selected, id, type }: DynamicGroupNodeProps) => {

  const {
    getHandlesForNode,
    schema,
    getAllowedChildrenTypes,
    getBlockedChildrenTypes,
    getNodeSchema,
    getEmptyStateMessage,
    isLabelEditable: isLabelEditableFn,
    readonly,
    addNode
  } = useWorkflowSchemaContext();

  const handles = getHandlesForNode(type);
  const nodeSchema = getNodeSchema(type);
  const emptyStateMessage = getEmptyStateMessage(type);
  const isLabelEditable = isLabelEditableFn(type);

  const { getNodes, setNodes } = useReactFlow();
  const { deleteNode } = useNodeDeletion();

  // Get reactive nodes and edges arrays
  const nodes = useNodes();
  const edges = useEdges();

  // Label editing state
  const [isEditingLabel, setIsEditingLabel] = useState(false);
  const [editedLabel, setEditedLabel] = useState(data.label);

  // Get allowed and blocked node types from schema
  const allowedNodeTypes = getAllowedChildrenTypes(type);
  const blockedNodeTypes = getBlockedChildrenTypes(type);

  // Get current node object
  const currentNode = useMemo(() => nodes.find(n => n.id === id), [nodes, id]);

  // Check if canAdd is enabled for this group node
  const canAdd = getConstraintValue('canAdd', nodeSchema, schema);

  // Check for outgoing connections
  const hasOutgoingConnections = useMemo(() => {
    if (!currentNode) return false;
    return getOutgoers(currentNode, nodes, edges).length > 0;
  }, [currentNode, nodes, edges]);

  // Find the source handle for positioning
  const sourceHandle = useMemo(() => {
    return handles.find(h => h.type === 'source');
  }, [handles]);

  // Show add button if canAdd is enabled and no outgoing connections exist
  const showAddButton = canAdd && !hasOutgoingConnections && !readonly;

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
          deleteDisabledReason = "Cannot delete group with outgoing connections";
      }
  }
  // if deletableConstraint === "false", canShowDelete remains false

  // Get child nodes count - only show add button when empty (sequential behavior)
  const childNodes = getNodes().filter(node => node.parentId === id);
  const hasChildren = childNodes.length > 0;

  // Handle adding a new node to this group
  const handleAddNode = useCallback((nodeType: string) => {
    if (!schema) {
      console.error('Schema is not available');
      return;
    }

    // Add node as first child of this group using parentId
    addNode(nodeType, {
      parentId: id,
    });
  }, [id, schema, addNode]);

  // Handle node deletion
  const handleDelete = useCallback(() => {
    deleteNode(id);
  }, [id, deleteNode]);

  // Handle creating a node connected to this group's output
  const createNode = useCallback((nodeType: string) => {
    if (!schema || !sourceHandle) {
      console.error('Schema or source handle is not available');
      return;
    }

    // Add node connected to this group's output
    addNode(nodeType, {
      sourceNodeId: id,
      sourceHandleId: sourceHandle.id,
    });
  }, [id, schema, sourceHandle, addNode]);

  // Handle label editing
  const handleStartEdit = useCallback(() => {
    setEditedLabel(data.label);
    setIsEditingLabel(true);
  }, [data.label]);

  const handleSaveLabel = useCallback(() => {
    if (editedLabel.trim() && editedLabel !== data.label) {
      setNodes((nodes) =>
        nodes.map((node) =>
          node.id === id
            ? { ...node, data: { ...node.data, label: editedLabel.trim() } }
            : node
        )
      );
    }
    setIsEditingLabel(false);
  }, [editedLabel, data.label, id, setNodes]);



  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSaveLabel();
    }
  }, [handleSaveLabel]);

  // Get execution status from node data
  const executionData = data as NodeExecutionData;
  const executionStatus = executionData.executionStatus;
  const executionLabel = executionData.executionLabel;
  const executionVariant = executionData.executionVariant;
  const executionContent = executionData.executionContent;
  const executionTooltip = executionData.executionTooltip;
  const executionError = executionData.executionError;

  // Get execution-based border styling (for group nodes)
  const executionBorderClass = getExecutionBorderClass(executionStatus, true);

  // Sequential group styling
  const borderStyle = 'border-2 border-border';
  const bgStyle = 'bg-card/50';
  const headerBorderStyle = 'border-border';
  const iconColorStyle = 'text-muted-foreground';

  // Group icon and label
  const Icon = Grid;
  const groupTypeLabel = 'Group of steps';

  return (
    <>
      <div className={cn('h-full w-full flex flex-col rounded-lg p-4 ', borderStyle, bgStyle, executionBorderClass)}>


      {/* Group header with Add button and Options menu */}
      <div className={`flex items-center gap-2 mb-2 pb-2 border-b ${headerBorderStyle} flex-shrink-0 pointer-events-auto`}>
        <Icon className={`h-4 w-4 ${iconColorStyle}`} />
        <div className="flex-1 min-w-0">
          {isEditingLabel ? (
            <div className="flex items-center gap-1">
              <Input
                value={editedLabel}
                onChange={(e) => setEditedLabel(e.target.value)}
                onKeyDown={handleKeyDown}
                onBlur={handleSaveLabel}
                autoFocus
                className="text-sm h-6 py-0 px-2"
              />
              <Button
                size="sm"
                variant="ghost"
                onClick={handleSaveLabel}
                className="h-6 w-6 p-0"
              >
                <Check className="h-3 w-3" />
              </Button>

            </div>
          ) : (
            <div className="flex items-center gap-1">
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-semibold text-foreground truncate">{data.label}</h3>
                <p className="text-xs text-muted-foreground">{groupTypeLabel}</p>
              </div>
              {isLabelEditable && !readonly && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={handleStartEdit}
                  className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Pencil className="h-3 w-3" />
                </Button>
              )}
            </div>
          )}
        </div>

        {/* Add Node Button - show always to allow adding parallel nodes */}
        {!readonly && (
          <AddNodeButton
            allowedNodeTypes={allowedNodeTypes.length > 0 ? allowedNodeTypes : undefined}
            blockedNodeTypes={blockedNodeTypes}
            onNodeSelect={handleAddNode}
            closeOnSelect={true}
            blockedNodeCategories={['Triggers']}
          />
        )}

        {/* Options menu with delete */}
        <NodeOptionsMenu
          onDelete={handleDelete}
          isDeletable={canShowDelete && !readonly}
          isDeleteDisabled={isDeleteDisabled}
          deleteDisabledReason={deleteDisabledReason}
          deleteLabel="Delete group and all children"
        />
      </div>

      {/* Empty state message - shown when group has no children */}
      {!hasChildren && emptyStateMessage && (
        <div className="flex-1 flex items-center justify-center pointer-events-none">
          <div className="text-center text-muted-foreground">
            <Icon className={cn('h-8 w-8 mx-auto mb-2 opacity-50', iconColorStyle)} />
            <p className="text-sm">{emptyStateMessage}</p>
          </div>
        </div>
      )}

      {/* Schema-driven handles */}
      {handles.map(handle => (
        <SchemaHandle
          key={handle.id}
          handleSchema={handle}
        />
      ))}

      {/* Execution Status Indicator - shows aggregated status badge and error tooltip */}
      {executionStatus && (
        <NodeExecutionIndicator
          status={executionStatus}
          label={executionLabel}
          variant={executionVariant}
          content={executionContent}
          tooltip={executionTooltip}
          error={executionError}
          compact
          isGroupNode={true}
        />
      )}
      </div>

      {/* Add Node Button - positioned after the group for creating connections */}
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
            blockedNodeTypes={sourceHandle.connection?.blockedNodeTypes}
            onNodeSelect={createNode}
            closeOnSelect={true}
            blockedNodeCategories={['Triggers']}
          />
        </div>
      )}
    </>
  );
});

DynamicGroupNode.displayName = 'DynamicGroupNode';
