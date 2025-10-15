import { memo } from 'react';
import { NodeResizer } from '@xyflow/react';
import { SequentialGroupNodeProps } from './sequential-group-node.types';
import { ArrowDown, AlertTriangle } from 'lucide-react';
import { useWorkflowSchemaStore } from '../../model/use-workflow-schema-store';
import { SchemaHandle } from '../../ui/SchemaHandle/SchemaHandle';

export const SequentialGroupNode = memo(({ data, selected, id }: SequentialGroupNodeProps) => {
  const handles = useWorkflowSchemaStore(state => state.getHandlesForNode('sequential'));

  return (
    <div className="h-full w-full flex flex-col bg-card/50 border-2 border-primary/50 rounded-lg p-4">
      <NodeResizer
        color={selected ? 'hsl(var(--primary))' : 'hsl(var(--primary) / 0.3)'}
        isVisible={selected}
        minWidth={300}
        minHeight={200}
      />

      <div className="flex items-center gap-2 mb-2 pb-2 border-b border-primary/30 flex-shrink-0">
        <ArrowDown className="h-4 w-4 text-primary" />
        <div>
          <h3 className="text-sm font-semibold text-foreground">{data.label}</h3>
          <p className="text-xs text-muted-foreground">Sequential Execution</p>
        </div>
      </div>

      {handles.map(handle => (
        <SchemaHandle
          key={handle.id}
          handleSchema={handle}
          sourceNodeId={id}
        />
      ))}
    </div>
  );
});

SequentialGroupNode.displayName = 'SequentialGroupNode';
