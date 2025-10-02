import { useRef, useEffect, useState, useCallback } from 'react';

interface Position {
  x: number;
  y: number;
}

interface UseDraggableOptions {
  /**
   * Whether dragging is disabled
   */
  disabled?: boolean;

  /**
   * Initial position
   */
  initialPosition?: Position;
}

/**
 * Custom hook for making elements draggable
 * Compatible with React 19 (doesn't use findDOMNode)
 */
export function useDraggable(options: UseDraggableOptions = {}) {
  const { disabled = false, initialPosition = { x: 0, y: 0 } } = options;

  const elementRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<Position>(initialPosition);
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef<Position>({ x: 0, y: 0 });

  const handleMouseDown = useCallback((e: React.MouseEvent | MouseEvent) => {
    if (disabled) return;

    // Only allow dragging from elements with data-drag-handle
    const target = e.target as HTMLElement;
    if (!target.closest('[data-drag-handle]')) return;

    setIsDragging(true);
    dragStart.current = {
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    };
    e.preventDefault();
  }, [disabled, position]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging) return;

    const newPosition = {
      x: e.clientX - dragStart.current.x,
      y: e.clientY - dragStart.current.y,
    };

    setPosition(newPosition);
  }, [isDragging]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  // Touch events for mobile
  const handleTouchStart = useCallback((e: React.TouchEvent | TouchEvent) => {
    if (disabled) return;

    const target = e.target as HTMLElement;
    if (!target.closest('[data-drag-handle]')) return;

    const touch = (e as TouchEvent).touches?.[0] || (e as React.TouchEvent).touches[0];
    if (!touch) return;

    setIsDragging(true);
    dragStart.current = {
      x: touch.clientX - position.x,
      y: touch.clientY - position.y,
    };
    e.preventDefault();
  }, [disabled, position]);

  const handleTouchMove = useCallback((e: TouchEvent) => {
    if (!isDragging) return;

    const touch = e.touches[0];
    if (!touch) return;

    const newPosition = {
      x: touch.clientX - dragStart.current.x,
      y: touch.clientY - dragStart.current.y,
    };

    setPosition(newPosition);
  }, [isDragging]);

  const handleTouchEnd = useCallback(() => {
    setIsDragging(false);
  }, []);

  // Set up event listeners
  useEffect(() => {
    if (disabled) return;

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    document.addEventListener('touchmove', handleTouchMove);
    document.addEventListener('touchend', handleTouchEnd);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('touchmove', handleTouchMove);
      document.removeEventListener('touchend', handleTouchEnd);
    };
  }, [disabled, handleMouseMove, handleMouseUp, handleTouchMove, handleTouchEnd]);

  return {
    elementRef,
    position,
    isDragging,
    handleMouseDown,
    handleTouchStart,
  };
}
