import { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { SchemaHandleProps } from './schema-handle.types';
import { cn } from '@synteraiq/design-system';

const positionMap: Record<string, Position> = {
  top: Position.Top,
  bottom: Position.Bottom,
  left: Position.Left,
  right: Position.Right,
};

export const SchemaHandle = memo(({ handleSchema, className }: SchemaHandleProps) => {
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

  return (
    <>
      <Handle
        id={id}
        type={type}
        position={handlePosition}
        isConnectable={connection?.connectable !== false}
        className={cn('!bg-transparent !border-transparent', className)}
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
    </>
  );
});

SchemaHandle.displayName = 'SchemaHandle';
