import { memo, useCallback, useState } from 'react';
import { NodeResizer, useReactFlow } from '@xyflow/react';
import { DynamicGroupNodeProps } from './dynamic-group-node.types';
import { GitBranch, ArrowDown, Pencil, Check, X } from 'lucide-react';
import { useWorkflowSchemaStore } from '../../model/use-workflow-schema-store';
import { SchemaHandle } from '../../ui/SchemaHandle/SchemaHandle';
import { AddNodeButton } from '../../ui/AddNodeButton/AddNodeButton';
import { NodeOptionsMenu } from '../../ui/NodeOptionsMenu';
import { NodeExecutionIndicator } from '../../ui/NodeExecutionIndicator/NodeExecutionIndicator';
import { addParallelNodeToGroup } from './parallel-group-node.utils';
import { useNodeDeletion } from '../../hooks/use-node-deletion';
import { NodeType, NodeExecutionData } from '../../model/workflow-schema.types';
import { Input, Button } from '@synteraiq/design-system';
import { cn } from '@synteraiq/design-system';
import { getConstraintValue } from '../../model/workflow-constants';
import { getExecutionBorderClass } from '../../utils/execution-utils';

/**
 * DynamicGroupNode - A unified group node component for both parallel and sequential execution
 *
 * This component dynamically renders based on the node type:
 * - 'parallel': Dashed border, GitBranch icon, parallel execution styling
 * - 'sequential': Solid border, ArrowDown icon, sequential execution styling
 *
 * Features:
 * - Visual container for grouping nodes
 * - Can contain approval nodes and other child nodes
 * - Resizable to accommodate more child nodes
 * - Uses schema-driven handles from workflow schema store
 * - Supports both parallel (simultaneous) and sequential execution flows
 */
export const DynamicGroupNode = memo(({ data, selected, id, type }: DynamicGroupNodeProps) => {
  const isParallel = type === 'parallel';
  const isSequential = type === 'sequential';

  const handles = useWorkflowSchemaStore(state => state.getHandlesForNode(type as NodeType));
  const schema = useWorkflowSchemaStore(state => state.schema);
  const getDefaultData = useWorkflowSchemaStore(state => state.getDefaultData);
  const getDisplayInfo = useWorkflowSchemaStore(state => state.getDisplayInfo);
  const getBlockedChildren = useWorkflowSchemaStore(state => state.getBlockedChildren);
  const nodeSchema = useWorkflowSchemaStore(state => state.getNodeSchema(type as NodeType));
  const emptyStateMessage = useWorkflowSchemaStore(state => state.getEmptyStateMessage(type as NodeType));
  const isLabelEditable = useWorkflowSchemaStore(state => state.isLabelEditable(type as NodeType));

  const { getNodes, getEdges, setNodes } = useReactFlow();
  const { deleteNode } = useNodeDeletion();

  // Label editing state
  const [isEditingLabel, setIsEditingLabel] = useState(false);
  const [editedLabel, setEditedLabel] = useState(data.label);

  // Get blocked node types from schema (prevent nesting groups)
  const blockedNodeTypes = getBlockedChildren(type as NodeType);

  // Check if this node is deletable
  const isDeletable = getConstraintValue('deletable', nodeSchema, null);

  // Get readonly state from store
  const readonly = useWorkflowSchemaStore(state => state.readonly);

  // Get child nodes count - for sequential groups, only show add button when empty
  const childNodes = getNodes().filter(node => node.parentId === id);
  const hasChildren = childNodes.length > 0;

  // Handle adding a new node to this group
  const handleAddNode = useCallback((nodeType: NodeType) => {
    if (!schema) {
      console.error('Schema is not available');
      return;
    }

    addParallelNodeToGroup(
      id, // parent group id
      nodeType,
      getNodes(),
      getEdges(),
      schema,
      getDefaultData,
      getDisplayInfo,
      setNodes
    );
  }, [id, getNodes, getEdges, schema, getDefaultData, getDisplayInfo, setNodes]);

  // Handle node deletion
  const handleDelete = useCallback(() => {
    deleteNode(id);
  }, [id, deleteNode]);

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

  const handleCancelEdit = useCallback(() => {
    setEditedLabel(data.label);
    setIsEditingLabel(false);
  }, [data.label]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSaveLabel();
    } else if (e.key === 'Escape') {
      handleCancelEdit();
    }
  }, [handleSaveLabel, handleCancelEdit]);

  // Get execution status from node data
  const executionData = data as NodeExecutionData;
  const executionStatus = executionData.executionStatus;
  const executionError = executionData.executionError;

  // Get execution-based border styling (for group nodes)
  const executionBorderClass = getExecutionBorderClass(executionStatus, true);

  // Dynamic styling based on node type
  const borderStyle = isParallel ? 'border-2 border-dashed border-accent-foreground/50' : 'border-2 border-primary/50';
  const bgStyle = isSequential ? 'bg-card/50' : '';
  const headerBorderStyle = isParallel ? 'border-accent-foreground/30' : 'border-primary/30';
  const iconColorStyle = isParallel ? 'text-accent-foreground' : 'text-primary';
  const resizerColor = isParallel
    ? (selected ? 'hsl(var(--accent-foreground))' : 'hsl(var(--accent-foreground) / 0.3)')
    : (selected ? 'hsl(var(--primary))' : 'hsl(var(--primary) / 0.3)');

  // Dynamic icon and label
  const Icon = isParallel ? GitBranch : ArrowDown;
  const executionLabel = isParallel ? 'Parallel Execution' : 'Sequential Execution';

  return (
    <div className={cn('h-full w-full flex flex-col rounded-lg p-4 group', borderStyle, bgStyle, executionBorderClass)}>
      {/* NodeResizer for resizing functionality */}
      <NodeResizer
        color={resizerColor}
        isVisible={selected}
        minWidth={300}
        minHeight={200}
      />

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
              <Button
                size="sm"
                variant="ghost"
                onClick={handleCancelEdit}
                className="h-6 w-6 p-0"
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-1">
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-semibold text-foreground truncate">{data.label}</h3>
                <p className="text-xs text-muted-foreground">{executionLabel}</p>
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

        {/* Add Node Button - only show for parallel (always) or sequential (when empty) */}
        {(isParallel || !hasChildren) && !readonly && (
          <AddNodeButton
            blockedNodeTypes={blockedNodeTypes}
            onNodeSelect={handleAddNode}
          />
        )}

        {/* Options menu with delete */}
        <NodeOptionsMenu
          onDelete={handleDelete}
          isDeletable={isDeletable && !readonly}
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
          error={executionError}
          compact
          isGroupNode={true}
        />
      )}
    </div>
  );
});

DynamicGroupNode.displayName = 'DynamicGroupNode';
