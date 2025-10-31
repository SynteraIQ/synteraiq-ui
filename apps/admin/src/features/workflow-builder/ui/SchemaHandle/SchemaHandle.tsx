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

  // Apply offset if provided for conditional handles
  const offset = style?.offset;
  const handleStyle = {
    ...(style?.color ? {
      backgroundColor: style.color,
      borderColor: style.color,
    } : {}),
    ...(offset ? {
      left: position === 'bottom' || position === 'top' ? `calc(50% + ${offset.x}px)` : undefined,
      top: position === 'left' || position === 'right' ? `calc(50% + ${offset.y}px)` : undefined,
    } : {}),
  };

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
            'absolute text-xs font-medium pointer-events-none bg-background/90 backdrop-blur-sm border border-border/50',
            'px-1.5 py-0.5 rounded ',
            position === 'top' && 'top-0 left-1/2 -translate-x-1/2 -translate-y-full mb-2',
            position === 'bottom' && 'bottom-0 left-1/2 -translate-x-1/2 translate-y-full mt-2',
            position === 'left' && 'left-0 top-1/2 -translate-y-1/2 -translate-x-full mr-2',
            position === 'right' && 'right-0 top-1/2 -translate-y-1/2 translate-x-full ml-2'
          )}
          style={offset ? {
            left: position === 'bottom' || position === 'top' ? `calc(50% + ${offset.x}px)` : undefined,
            top: position === 'left' || position === 'right' ? `calc(50% + ${offset.y}px)` : undefined,
          } : undefined}
        >
          {label}
        </div>
      )}
    </>
  );
});

SchemaHandle.displayName = 'SchemaHandle';
