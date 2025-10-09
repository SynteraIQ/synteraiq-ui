import { memo } from 'react';
import { NodeResizer, Handle, Position } from '@xyflow/react';
import { SequentialGroupNodeProps } from './sequential-group-node.types';
import { ArrowDown, AlertTriangle } from 'lucide-react';

/**
 * SequentialGroupNode - A group node for sequential execution of child nodes
 *
 * Features:
 * - Visual container for grouping nodes that execute sequentially
 * - Styled with solid border to indicate sequential execution flow
 * - Can contain approval nodes and other child nodes
 * - Child nodes execute one after another in order
 * - Resizable to accommodate more child nodes
 */
export const SequentialGroupNode = memo(({ data, selected }: SequentialGroupNodeProps) => {
  return (
    <div className="h-full w-full flex flex-col bg-card/50 border-2 border-primary/50 rounded-lg p-4">
      {/* Target handle - for incoming connections */}
      <Handle
        type="target"
        position={Position.Top}
        className="!bg-primary !border-primary"
      />

      {/* NodeResizer for resizing functionality */}
      <NodeResizer
        color={selected ? 'hsl(var(--primary))' : 'hsl(var(--primary) / 0.3)'}
        isVisible={selected}
        minWidth={300}
        minHeight={200}
      />

      {/* Group header */}
      <div className="flex items-center gap-2 mb-2 pb-2 border-b border-primary/30 flex-shrink-0">
        <ArrowDown className="h-4 w-4 text-primary" />
        <div>
          <h3 className="text-sm font-semibold text-foreground">{data.label}</h3>
          <p className="text-xs text-muted-foreground">Sequential Execution</p>
        </div>
      </div>

      {/* Content area for child nodes - fills remaining space */}
      <div className="flex-1 flex items-center justify-center text-xs text-muted-foreground relative">
        {data.isDraggingOut ? (
          /* Warning overlay when dragging out */
          <div className="absolute inset-0 bg-destructive/20 backdrop-blur-sm flex items-center justify-center rounded">
            <div className="flex items-center gap-2 p-4 bg-destructive/90 text-destructive-foreground rounded-md shadow-lg">
              <AlertTriangle className="h-5 w-5 flex-shrink-0" />
              <span className="text-sm font-medium">
                Releasing will remove this node from the group
              </span>
            </div>
          </div>
        ) : (
          /* Default message */
          <span>Drop nodes here for sequential execution</span>
        )}
      </div>

      {/* Source handle - for outgoing connections */}
      <Handle
        type="source"
        position={Position.Bottom}
        className="!bg-primary !border-primary"
      />
    </div>
  );
});

SequentialGroupNode.displayName = 'SequentialGroupNode';
