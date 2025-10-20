import { memo, useCallback } from 'react';
import { NodeResizer, useReactFlow } from '@xyflow/react';
import { ParallelGroupNodeProps } from './parallel-group-node.types';
import { GitBranch } from 'lucide-react';
import { useWorkflowSchemaStore } from '../../model/use-workflow-schema-store';
import { SchemaHandle } from '../../ui/SchemaHandle/SchemaHandle';
import { AddNodeButton } from '../../ui/AddNodeButton/AddNodeButton';
import { NodeOptionsMenu } from '../../ui/NodeOptionsMenu';
import { addParallelNodeToGroup } from './parallel-group-node.utils';
import { useNodeDeletion } from '../../hooks/use-node-deletion';
import { NodeType } from '../../model/workflow-schema.types';

/**
 * ParallelGroupNode - A group node for parallel execution of child nodes
 *
 * Features:
 * - Visual container for grouping nodes that execute in parallel
 * - Styled with dashed border to indicate parallel execution flow
 * - Can contain approval nodes and other child nodes
 * - Child nodes execute simultaneously
 * - Resizable to accommodate more child nodes
 * - Uses schema-driven handles from workflow schema store
 */
export const ParallelGroupNode = memo(({ data, selected, id }: ParallelGroupNodeProps) => {
  const handles = useWorkflowSchemaStore(state => state.getHandlesForNode('parallel'));
  const schema = useWorkflowSchemaStore(state => state.schema);
  const getDefaultData = useWorkflowSchemaStore(state => state.getDefaultData);
  const getDisplayInfo = useWorkflowSchemaStore(state => state.getDisplayInfo);
  const getBlockedChildren = useWorkflowSchemaStore(state => state.getBlockedChildren);
  const nodeSchema = useWorkflowSchemaStore(state => state.getNodeSchema('parallel'));

  const { getNodes, getEdges, setNodes } = useReactFlow();
  const { deleteNode } = useNodeDeletion();

  // Get blocked node types from schema (prevent nesting groups)
  const blockedNodeTypes = getBlockedChildren('parallel');

  // Check if this node is deletable
  const isDeletable = nodeSchema?.constraints?.deletable ?? false;

  // Handle adding a new node to this parallel group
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

  return (
    <div className="h-full w-full flex flex-col border-2 border-dashed border-accent-foreground/50 rounded-lg p-4">
      {/* NodeResizer for resizing functionality */}
      <NodeResizer
        color={selected ? 'hsl(var(--accent-foreground))' : 'hsl(var(--accent-foreground) / 0.3)'}
        isVisible={selected}
        minWidth={300}
        minHeight={200}
      />

      {/* Group header with Add button and Options menu */}
      <div className="flex items-center gap-2 mb-2 pb-2 border-b border-accent-foreground/30 flex-shrink-0 pointer-events-auto">
        <GitBranch className="h-4 w-4 text-accent-foreground" />
        <div className="flex-1">
          <h3 className="text-sm font-semibold text-foreground">{data.label}</h3>
          <p className="text-xs text-muted-foreground">Parallel Execution</p>
        </div>

        {/* Add Node Button - in header */}
        <AddNodeButton
          blockedNodeTypes={blockedNodeTypes}
          onNodeSelect={handleAddNode}
        />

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
          className="!bg-accent-foreground !border-accent-foreground"
        />
      ))}
    </div>
  );
});

ParallelGroupNode.displayName = 'ParallelGroupNode';
