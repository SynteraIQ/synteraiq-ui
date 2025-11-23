'use client';

import React, { useEffect, useState, useCallback, useRef } from 'react';
import { createPortal } from 'react-dom';
import { ChatProvider } from '../ai/ai-chat/ChatProvider';
import { ChatDrawerHeaderProps } from './ChatDrawerHeader';
import { ChatDrawerContent } from './ChatDrawerContent';
import { ChatDrawerFooter } from './ChatDrawerFooter';
import { ChatDrawerHeader } from './ChatDrawerHeader';
import type { ChatDrawerProps, PageContext } from './chat-drawer.types';
import styles from './ChatDrawer.module.css';

/**
 * ChatDrawer Component
 * 
 * A slide-in drawer that provides contextual AI chat assistance.
 * Features:
 * - Smooth slide-in/slide-out animations
 * - Full ChatProvider integration
 * - Context-aware suggestions and actions
 * - File attachments and @mentions
 * - Responsive design (full-width on mobile)
 * - Accessible (keyboard navigation, focus management, ARIA)
 * 
 * @example
 * ```tsx
 * <ChatDrawer
 *   isOpen={isOpen}
 *   onClose={() => setIsOpen(false)}
 *   context={{
 *     contextType: 'capex-proposals',
 *     title: 'CapEx Assistant',
 *     suggestions: ['Create proposal', 'Check budget'],
 *     actions: ['Summarize', 'Find similar']
 *   }}
 *   enableMentions
 *   enableAttachments
 * />
 * ```
 */
export const ChatDrawer: React.FC<ChatDrawerProps> = ({
  isOpen,
  onClose,
  width = '400px',
  position = 'right',
  context,
  apiUrl = '/api/v1/chat/message',
  enableAttachments = false,
  enableMentions = false,
  enableTypingIndicator = true,
  suggestionMode = 'with-followups',
  className = '',
  sessionId,
  onSessionCreated,
}) => {
  const [isClosing, setIsClosing] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const drawerRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  // Handle mount/unmount for portal
  useEffect(() => {
    setIsMounted(true);
    return () => setIsMounted(false);
  }, []);

  // Handle body scroll lock
  useEffect(() => {
    if (isOpen && !isClosing) {
      document.body.classList.add('drawerOpen');
      document.body.style.overflow = 'hidden';
    } else {
      document.body.classList.remove('drawerOpen');
      document.body.style.overflow = '';
    }

    return () => {
      document.body.classList.remove('drawerOpen');
      document.body.style.overflow = '';
    };
  }, [isOpen, isClosing]);

  // Focus management
  useEffect(() => {
    if (isOpen && drawerRef.current) {
      // Save previous focus
      previousFocusRef.current = document.activeElement as HTMLElement;
      
      // Focus drawer
      const firstFocusable = drawerRef.current.querySelector(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      ) as HTMLElement;
      
      if (firstFocusable) {
        setTimeout(() => firstFocusable.focus(), 100);
      }
    }

    return () => {
      // Restore focus when drawer closes
      if (!isOpen && previousFocusRef.current) {
        previousFocusRef.current.focus();
      }
    };
  }, [isOpen]);

  // Keyboard navigation
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape' && isOpen) {
      handleClose();
    }

    // Tab trapping
    if (e.key === 'Tab' && drawerRef.current) {
      const focusableElements = drawerRef.current.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      const firstElement = focusableElements[0] as HTMLElement;
      const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

      if (e.shiftKey && document.activeElement === firstElement) {
        e.preventDefault();
        lastElement?.focus();
      } else if (!e.shiftKey && document.activeElement === lastElement) {
        e.preventDefault();
        firstElement?.focus();
      }
    }
  }, [isOpen]);

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const handleClose = useCallback(() => {
    setIsClosing(true);
    setTimeout(() => {
      setIsClosing(false);
      onClose();
    }, 200); // Match animation duration
  }, [onClose]);

  const handleBackdropClick = useCallback((e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      handleClose();
    }
  }, [handleClose]);

  const handleMinimize = useCallback(() => {
    setIsMinimized(!isMinimized);
  }, [isMinimized]);

  if (!isMounted || !isOpen) {
    return null;
  }

  const drawerContent = (
    <>
      {/* Backdrop */}
      <div
        className={styles.backdrop}
        onClick={handleBackdropClick}
        aria-hidden="true"
      />

      {/* Drawer */}
      <div
        ref={drawerRef}
        className={`${styles.drawer} ${
          position === 'left' ? styles.drawerLeft : styles.drawerRight
        } ${isClosing ? styles.drawerClosing : ''} ${className}`}
        style={{ width: isMinimized ? '64px' : width }}
        role="dialog"
        aria-modal="true"
        aria-label={context?.title || 'AI Chat Assistant'}
      >
        <ChatProvider
          apiUrl={apiUrl}
          sessionId={sessionId}
          onNewChat={() => {
            // Handle new chat creation
            if (onSessionCreated) {
              // Session ID will be provided by ChatProvider
              console.log('New chat session created');
            }
          }}
        >
          {/* Header */}
          <ChatDrawerHeader
            title={context?.title || 'AI Assistant'}
            contextType={context?.contextType}
            onClose={handleClose}
            onMinimize={handleMinimize}
          />

          {/* Content */}
          {!isMinimized && (
            <>
              <ChatDrawerContent suggestionMode={suggestionMode} />

              {/* Footer */}
              <ChatDrawerFooter
                enableMentions={enableMentions || context?.enableMentions}
                enableAttachments={enableAttachments || context?.enableAttachments}
                suggestions={context?.suggestions}
                actions={context?.actions}
                suggestionMode={suggestionMode}
              />
            </>
          )}
        </ChatProvider>
      </div>
    </>
  );

  // Render in portal
  return createPortal(drawerContent, document.body);
};

ChatDrawer.displayName = 'ChatDrawer';

