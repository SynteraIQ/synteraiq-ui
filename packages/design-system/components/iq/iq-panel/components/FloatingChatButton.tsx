'use client';

import React, { useCallback } from 'react';
import { Sparkles } from 'lucide-react';
import { cn } from '../../../../utils';
import { useIqPanel } from './IqPanelProvider';

export interface FloatingChatButtonProps {
  /**
   * Position mode: 'fixed' (floating FAB) or 'relative' (inline with content)
   * Default: 'fixed'
   */
  position?: 'fixed' | 'relative';
  
  /**
   * Custom className for styling
   */
  className?: string;
}

/**
 * Floating "Ask AI" button component
 * 
 * A persistent floating action button (FAB) that appears in the bottom-right corner
 * of the screen, making the AI chat feature easily discoverable for users.
 * 
 * This button is always visible (unless chat is disabled) and provides a quick
 * way to access the AI chat overlay from any page.
 * 
 * Can be positioned as:
 * - 'fixed': Floating FAB in bottom-right corner (default)
 * - 'relative': Inline button that flows with content (useful below pagination)
 */
export const FloatingChatButton: React.FC<FloatingChatButtonProps> = ({
  position = 'fixed',
  className = '',
}) => {
  const { isShowingChat, setIsShowingChat, showChatEnabled } = useIqPanel();
  const [hasPagination, setHasPagination] = React.useState(false);

  // Memoize chat toggle handler to prevent infinite loops
  const handleChatToggle = useCallback(() => {
    if (setIsShowingChat) {
      setIsShowingChat(!isShowingChat);
    }
  }, [isShowingChat, setIsShowingChat]);

  // Check if pagination exists in the DOM (to avoid duplication)
  React.useEffect(() => {
    if (position === 'fixed' && typeof document !== 'undefined') {
      const checkPagination = () => {
        const paginationElement = document.querySelector('[data-pagination-present="true"]');
        setHasPagination(!!paginationElement);
      };
      
      // Check immediately
      checkPagination();
      
      // Watch for changes using MutationObserver
      const observer = new MutationObserver(checkPagination);
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['data-pagination-present'],
      });
      
      return () => observer.disconnect();
    }
  }, [position]);

  // Hide if chat is disabled
  if (!showChatEnabled) {
    return null;
  }

  // Hide the button when chat is open (to avoid overlapping with chat interface)
  if (isShowingChat) {
    return null;
  }

  // Hide fixed button if pagination exists (pagination will show its own button)
  if (position === 'fixed' && hasPagination) {
    return null;
  }

  const positionClasses = position === 'fixed' 
    ? "fixed right-6 bottom-6 z-[9999]"
    : "relative inline-flex";

  return (
    <button
      onClick={handleChatToggle}
      type="button"
      className={cn(
        // Base styles - FAB design
        positionClasses,
        "w-14 h-14 rounded-full",
        "flex items-center justify-center",
        "shadow-lg hover:shadow-xl",
        "transition-all duration-300",
        "hover:scale-110 active:scale-95",
        position === 'fixed' && "animate-in fade-in slide-in-from-bottom-4",
        // Color styles - Purple gradient
        "bg-gradient-to-r from-purple-500 to-purple-600 text-white hover:from-purple-600 hover:to-purple-700",
        // Focus styles for accessibility
        "focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2",
        // Ensure button is clickable - high z-index and pointer-events
        "cursor-pointer pointer-events-auto",
        className
      )}
      title="Ask AI"
      aria-label="Open AI chat"
    >
      <Sparkles className="w-6 h-6" />
    </button>
  );
};

