import { memo, useCallback } from 'react';
import { NodeResizer, useReactFlow } from '@xyflow/react';
import { DynamicGroupNodeProps } from './dynamic-group-node.types';
import { GitBranch, ArrowDown } from 'lucide-react';
import { useWorkflowSchemaStore } from '../../model/use-workflow-schema-store';
import { SchemaHandle } from '../../ui/SchemaHandle/SchemaHandle';
import { AddNodeButton } from '../../ui/AddNodeButton/AddNodeButton';
import { NodeOptionsMenu } from '../../ui/NodeOptionsMenu';
import { addParallelNodeToGroup } from './parallel-group-node.utils';
import { useNodeDeletion } from '../../hooks/use-node-deletion';
import { NodeType } from '../../model/workflow-schema.types';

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

  const { getNodes, getEdges, setNodes } = useReactFlow();
  const { deleteNode } = useNodeDeletion();

  // Get blocked node types from schema (prevent nesting groups)
  const blockedNodeTypes = getBlockedChildren(type as NodeType);

  // Check if this node is deletable
  const isDeletable = nodeSchema?.constraints?.deletable ?? false;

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

  // Dynamic styling based on node type
  const borderStyle = isParallel ? 'border-2 border-dashed border-accent-foreground/50' : 'border-2 border-primary/50';
  const bgStyle = isSequential ? 'bg-card/50' : '';
  const headerBorderStyle = isParallel ? 'border-accent-foreground/30' : 'border-primary/30';
  const iconColorStyle = isParallel ? 'text-accent-foreground' : 'text-primary';
  const handleClassName = isParallel ? '!bg-accent-foreground !border-accent-foreground' : '';
  const resizerColor = isParallel
    ? (selected ? 'hsl(var(--accent-foreground))' : 'hsl(var(--accent-foreground) / 0.3)')
    : (selected ? 'hsl(var(--primary))' : 'hsl(var(--primary) / 0.3)');

  // Dynamic icon and label
  const Icon = isParallel ? GitBranch : ArrowDown;
  const executionLabel = isParallel ? 'Parallel Execution' : 'Sequential Execution';

  return (
    <div className={`h-full w-full flex flex-col ${borderStyle} ${bgStyle} rounded-lg p-4`}>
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
        <div className="flex-1">
          <h3 className="text-sm font-semibold text-foreground">{data.label}</h3>
          <p className="text-xs text-muted-foreground">{executionLabel}</p>
        </div>

        {/* Add Node Button - only show for parallel (always) or sequential (when empty) */}
        {(isParallel || !hasChildren) && (
          <AddNodeButton
            blockedNodeTypes={blockedNodeTypes}
            onNodeSelect={handleAddNode}
          />
        )}

        {/* Options menu with delete */}
        <NodeOptionsMenu
          onDelete={handleDelete}
          isDeletable={isDeletable}
          deleteLabel="Delete group and all children"
        />
      </div>

      {/* Schema-driven handles */}
      {handles.map(handle => (
        <SchemaHandle
          key={handle.id}
          handleSchema={handle}
          className={handleClassName}
        />
      ))}
    </div>
  );
});

DynamicGroupNode.displayName = 'DynamicGroupNode';
