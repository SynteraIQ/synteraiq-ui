import { memo, useCallback } from 'react';
import { NodeResizer, useReactFlow } from '@xyflow/react';
import { SequentialGroupNodeProps } from './sequential-group-node.types';
import { ArrowDown } from 'lucide-react';
import { useWorkflowSchemaStore } from '../../model/use-workflow-schema-store';
import { SchemaHandle } from '../../ui/SchemaHandle/SchemaHandle';
import { AddNodeButton } from '../../ui/AddNodeButton/AddNodeButton';
import { NodeOptionsMenu } from '../../ui/NodeOptionsMenu';
import { addParallelNodeToGroup } from './parallel-group-node.utils';
import { useNodeDeletion } from '../../hooks/use-node-deletion';
import { NodeType } from '../../model/workflow-schema.types';

export const SequentialGroupNode = memo(({ data, selected, id }: SequentialGroupNodeProps) => {
  const handles = useWorkflowSchemaStore(state => state.getHandlesForNode('sequential'));
  const schema = useWorkflowSchemaStore(state => state.schema);
  const getDefaultData = useWorkflowSchemaStore(state => state.getDefaultData);
  const getDisplayInfo = useWorkflowSchemaStore(state => state.getDisplayInfo);
  const getBlockedChildren = useWorkflowSchemaStore(state => state.getBlockedChildren);
  const nodeSchema = useWorkflowSchemaStore(state => state.getNodeSchema('sequential'));

  const { getNodes, getEdges, setNodes } = useReactFlow();
  const { deleteNode } = useNodeDeletion();

  // Get blocked node types from schema (prevent nesting groups)
  const blockedNodeTypes = getBlockedChildren('sequential');

  // Check if this node is deletable
  const isDeletable = nodeSchema?.constraints?.deletable ?? false;

  // Handle adding a new node to this sequential group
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
    <div className="relative h-full w-full flex flex-col bg-card/50 border-2 border-primary/50 rounded-lg p-4">
      <NodeResizer
        color={selected ? 'hsl(var(--primary))' : 'hsl(var(--primary) / 0.3)'}
        isVisible={selected}
        minWidth={300}
        minHeight={200}
      />

      {/* Group header with Add button and Options menu */}
      <div className="flex items-center gap-2 mb-2 pb-2 border-b border-primary/30 flex-shrink-0">
        <ArrowDown className="h-4 w-4 text-primary" />
        <div className="flex-1">
          <h3 className="text-sm font-semibold text-foreground">{data.label}</h3>
          <p className="text-xs text-muted-foreground">Sequential Execution</p>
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

      {handles.map(handle => (
        <SchemaHandle
          key={handle.id}
          handleSchema={handle}
        />
      ))}
    </div>
  );
});

SequentialGroupNode.displayName = 'SequentialGroupNode';
