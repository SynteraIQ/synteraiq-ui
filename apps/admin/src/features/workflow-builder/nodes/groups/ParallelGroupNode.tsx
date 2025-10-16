import { memo } from 'react';
import { NodeResizer } from '@xyflow/react';
import { ParallelGroupNodeProps } from './parallel-group-node.types';
import { GitBranch, Plus } from 'lucide-react';
import { useWorkflowSchemaStore } from '../../model/use-workflow-schema-store';
import { SchemaHandle } from '../../ui/SchemaHandle/SchemaHandle';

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

  return (
    <div className="h-full w-full flex flex-col bg-accent/30 border-2 border-dashed border-accent-foreground/50 rounded-lg p-4">
      {/* NodeResizer for resizing functionality */}
      <NodeResizer
        color={selected ? 'hsl(var(--accent-foreground))' : 'hsl(var(--accent-foreground) / 0.3)'}
        isVisible={selected}
        minWidth={300}
        minHeight={200}
      />

      {/* Group header */}
      <div className="flex items-center gap-2 mb-2 pb-2 border-b border-accent-foreground/30 flex-shrink-0">
        <GitBranch className="h-4 w-4 text-accent-foreground" />
        <div>
          <h3 className="text-sm font-semibold text-foreground">{data.label}</h3>
          <p className="text-xs text-muted-foreground">Parallel Execution</p>
        </div>
      </div>

      {/* Content area for child nodes - fills remaining space */}
      <button
        className="flex items-center gap-1 px-2 py-1.5 text-xs font-semibold text-accent-foreground rounded-md bg-accent-foreground/5"
        onClick={() => console.log('Add node')}
      >
        <Plus className="h-4 w-4" />
        Add Node
      </button>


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
