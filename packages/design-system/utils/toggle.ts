"use client";
import { useState, useCallback } from 'react';

interface UseToggleReturn {
  isOpen: boolean;
  open: () => void;
  close: () => void;
  toggle: () => void;
  setIsOpen: (value: boolean) => void;
}

/**
 * Custom hook for managing boolean toggle state (open/close, visible/hidden, etc.)
 * 
 * @param initialValue - Initial state value (default: false)
 * @returns Object with state and control functions
 * 
 * @example
 * ```tsx
 * const { isOpen, open, close, toggle } = useToggle();
 * 
 * return (
 *   <div>
 *     <button onClick={toggle}>Toggle</button>
 *     <button onClick={open}>Open</button>
 *     <button onClick={close}>Close</button>
 *     {isOpen && <div>Content</div>}
 *   </div>
 * );
 * ```
 */
export function useToggle(initialValue: boolean = false): UseToggleReturn {
  const [isOpen, setIsOpen] = useState(initialValue);

  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);
  const toggle = useCallback(() => setIsOpen(prev => !prev), []);

  return {
    isOpen,
    open,
    close,
    toggle,
    setIsOpen
  };
}