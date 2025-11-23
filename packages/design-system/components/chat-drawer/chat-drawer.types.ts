/**
 * Type definitions for ChatDrawer component
 */

export interface PageContext {
  contextType: string;
  title: string;
  suggestions: string[];
  actions?: string[];
  agent?: string;
  apiUrl?: string;
  enableAttachments?: boolean;
  enableMentions?: boolean;
}

export interface ChatDrawerProps {
  /**
   * Controls drawer visibility
   */
  isOpen: boolean;

  /**
   * Callback when drawer should close
   */
  onClose: () => void;

  /**
   * Drawer width
   * @default '400px'
   */
  width?: string;

  /**
   * Slide direction
   * @default 'right'
   */
  position?: 'left' | 'right';

  /**
   * Current page context for contextual suggestions
   */
  context?: PageContext;

  /**
   * API endpoint for chat messages
   * @default '/api/v1/chat/message'
   */
  apiUrl?: string;

  /**
   * Enable file attachment feature
   * @default false
   */
  enableAttachments?: boolean;

  /**
   * Enable @mentions feature
   * @default false
   */
  enableMentions?: boolean;

  /**
   * Show typing indicator when bot is responding
   * @default true
   */
  enableTypingIndicator?: boolean;

  /**
   * Suggestion display mode
   * - 'empty-only': Show suggestions only in empty state
   * - 'with-followups': Show empty state + follow-up suggestions after responses (default)
   * - 'none': Disable all suggestions
   * @default 'with-followups'
   */
  suggestionMode?: 'empty-only' | 'with-followups' | 'none';

  /**
   * Custom className for styling
   */
  className?: string;

  /**
   * Session ID for continuing conversations
   */
  sessionId?: string;

  /**
   * Callback when new session is created
   */
  onSessionCreated?: (sessionId: string) => void;
}

export interface ChatDrawerHeaderProps {
  /**
   * Display title
   */
  title: string;

  /**
   * Page context badge
   */
  contextType?: string;

  /**
   * Close button handler
   */
  onClose: () => void;

  /**
   * Minimize button handler
   */
  onMinimize?: () => void;

  /**
   * Show conversation history handler
   */
  onShowHistory?: () => void;

  /**
   * Available models for selection
   */
  availableModels?: string[];

  /**
   * Currently selected model
   */
  selectedModel?: string;

  /**
   * Model selection handler
   */
  onModelChange?: (model: string) => void;
}

export interface ChatDrawerContentProps {
  /**
   * Suggestion display mode
   */
  suggestionMode?: 'empty-only' | 'with-followups' | 'none';

  /**
   * Custom className
   */
  className?: string;
}

export interface ChatDrawerFooterProps {
  /**
   * Enable @mentions
   */
  enableMentions?: boolean;

  /**
   * Enable file attachments
   */
  enableAttachments?: boolean;

  /**
   * Context-aware suggestions
   */
  suggestions?: string[];

  /**
   * Quick action buttons
   */
  actions?: string[];

  /**
   * Suggestion display mode
   */
  suggestionMode?: 'empty-only' | 'with-followups' | 'none';

  /**
   * Custom className
   */
  className?: string;
}

