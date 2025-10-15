import { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { Plus } from 'lucide-react';
import { Button } from '@synteraiq/design-system';
import { SchemaHandleProps } from './schema-handle.types';
import { cn } from '@synteraiq/design-system';
import { NodeCatalogue } from '../NodeCatalogue/NodeCatalogue';
import { useNodeCreation } from '../../hooks/use-node-creation';

const positionMap: Record<string, Position> = {
  top: Position.Top,
  bottom: Position.Bottom,
  left: Position.Left,
  right: Position.Right,
};

export const SchemaHandle = memo(({ handleSchema, className, sourceNodeId }: SchemaHandleProps) => {
  const {
    id,
    type,
    position,
    connection,
    style,
    label,
  } = handleSchema;

  const handlePosition = positionMap[position] || Position.Top;

  const handleStyle = style?.color
    ? {
      backgroundColor: style.color,
      borderColor: style.color,
    }
    : undefined;

  // Check if this is a source handle with allowed node types
  const showNodeCatalogue =
    type === 'source' &&
    connection.allowedNodeTypes &&
    connection.allowedNodeTypes.length > 0;

  // Use node creation hook
  const { createNode } = useNodeCreation(sourceNodeId, id);

  // Calculate button position based on handle position
  const getButtonPosition = () => {
    switch (position) {
      case 'top':
        return 'top-0 left-1/2 -translate-x-1/2 -translate-y-full -mt-6';
      case 'bottom':
        return 'bottom-0 left-1/2 -translate-x-1/2 translate-y-full mt-6';
      case 'left':
        return 'left-0 top-1/2 -translate-y-1/2 -translate-x-full -ml-6';
      case 'right':
        return 'right-0 top-1/2 -translate-y-1/2 translate-x-full ml-6';
      default:
        return 'bottom-0 left-1/2 -translate-x-1/2 translate-y-full mt-6';
    }
  };

  return (
    <>
      <Handle
        id={id}
        type={type}
        position={handlePosition}
        isConnectable={connection.connectable !== false}
        className={cn('!bg-primary !border-primary', className)}
        style={handleStyle}
      />
      {label && (
        <div
          className={cn(
            'absolute text-xs text-muted-foreground font-medium',
            position === 'top' && 'top-0 left-1/2 -translate-x-1/2 -translate-y-full mb-1',
            position === 'bottom' && 'bottom-0 left-1/2 -translate-x-1/2 translate-y-full mt-1',
            position === 'left' && 'left-0 top-1/2 -translate-y-1/2 -translate-x-full mr-1',
            position === 'right' && 'right-0 top-1/2 -translate-y-1/2 translate-x-full ml-1'
          )}
        >
          {label}
        </div>
      )}
      {showNodeCatalogue && (
        <div className={cn('absolute', getButtonPosition())}>
          <NodeCatalogue
            allowedNodeTypes={connection.allowedNodeTypes}
            onNodeSelect={createNode}
          >
            <Button
              size="icon"
              variant="secondary"
              className="h-6 w-6 rounded-full shadow-md hover:shadow-lg transition-shadow"
            >
              <Plus className="h-3 w-3" />
            </Button>
          </NodeCatalogue>
        </div>
      )}
    </>
  );
});

SchemaHandle.displayName = 'SchemaHandle';
