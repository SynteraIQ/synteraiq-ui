/**
 * Chat UI Styling Configuration
 * 
 * Centralized chat interface styling for consistent user experience
 * across all IQ panels and chat features.
 */

export const chatStyles = {
  /**
   * Message Bubble Styles
   */
  messageBubble: {
    user: {
      container: "flex justify-end mb-2",
      bubble: "bg-gradient-to-br from-purple-600 to-pink-600 text-white rounded-[20px] rounded-br-[6px] shadow-sm px-4 py-2.5",
      text: "text-sm leading-relaxed whitespace-pre-wrap"
    },
    assistant: {
      container: "flex justify-start mb-2",
      bubble: "bg-muted/50 border border-border/30 rounded-[20px] rounded-bl-[6px] px-4 py-2.5",
      text: "text-sm leading-relaxed whitespace-pre-wrap"
    },
    loading: {
      container: "flex justify-start mb-2",
      bubble: "bg-muted/50 border border-border/30 rounded-[20px] rounded-bl-[6px] px-4 py-2.5",
      dots: "flex items-center gap-1.5",
      dot: "h-2 w-2 bg-purple-500/60 rounded-full animate-bounce"
    }
  },

  /**
   * Input Field Styles
   */
  input: {
    container: "flex items-center gap-2",
    wrapper: "flex-1 relative",
    field: "border border-border/50 bg-background hover:border-border focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20 rounded-full px-4 pr-12 transition-all",
    placeholder: "Ask me anything...",
    buttonContainer: "absolute right-2 top-1/2 -translate-y-1/2"
  },

  /**
   * Send Button Styles
   */
  sendButton: {
    base: "h-8 w-8 p-0 rounded-full transition-all duration-200",
    active: "bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 shadow-md hover:shadow-lg",
    inactive: "hover:bg-muted",
    icon: {
      active: "h-4 w-4 text-white transition-colors",
      inactive: "h-4 w-4 text-muted-foreground transition-colors"
    }
  },

  /**
   * Quick Action Button Styles
   */
  quickAction: {
    container: "flex flex-wrap gap-2",
    button: "h-8 px-3 text-xs border border-border/50 hover:border-purple-500/50 hover:bg-purple-50 dark:hover:bg-purple-950/20 text-muted-foreground hover:text-purple-700 dark:hover:text-purple-400 rounded-full transition-all",
    icon: "h-3 w-3 mr-1.5 opacity-60"
  },

  /**
   * Chat Container Styles
   */
  container: {
    main: "flex flex-col flex-1 relative",
    messages: "flex-1 overflow-hidden bg-background",
    scrollArea: "h-full px-4",
    inputArea: "p-3 bg-background",
    quickActionsArea: "px-3 pb-3"
  }
} as const;

/**
 * Helper function to get message bubble classes
 */
export function getMessageBubbleClasses(role: 'user' | 'assistant') {
  return chatStyles.messageBubble[role];
}

/**
 * Helper function to get send button classes
 */
export function getSendButtonClasses(hasValue: boolean, isDisabled: boolean) {
  const baseClasses = chatStyles.sendButton.base;
  const stateClasses = hasValue && !isDisabled 
    ? chatStyles.sendButton.active 
    : chatStyles.sendButton.inactive;
  
  return `${baseClasses} ${stateClasses}`;
}

/**
 * Helper function to get send icon classes
 */
export function getSendIconClasses(hasValue: boolean, isDisabled: boolean) {
  return hasValue && !isDisabled
    ? chatStyles.sendButton.icon.active
    : chatStyles.sendButton.icon.inactive;
}

