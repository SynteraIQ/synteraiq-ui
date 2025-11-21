// Chat System - Modular components for building advanced chat interfaces

// Mention System
export { MentionChip, MentionDropdown, useMentions } from './MentionSystem'
export type { 
  MentionType, 
  MentionItem, 
  FileMention,
  DocumentMention,
  ModelMention,
  AgentMention,
  AnyMention, 
  MentionSearchResult,
  MentionConfig,
  MentionChipProps, 
  MentionDropdownProps 
} from './MentionSystem/mention.types'

// Auto-expanding Textarea
export { AutoExpandTextarea, useAutoExpand } from './AutoExpandTextarea'
export type { AutoExpandTextareaProps } from './AutoExpandTextarea/AutoExpandTextarea'

// Action Bar
export { ActionBar } from './ActionBar'
export type { ActionBarProps, ActionConfig } from './ActionBar/ActionBar'

// Advanced Chat Input (Main Component)
export { ChatInput, ChatInput as AdvancedChatInput } from './ChatInput'
export type { 
  ChatInputProps, 
  ChatInputProps as AdvancedChatInputProps, 
  ModelOption 
} from './ChatInput/ChatInput'

// Floating Chat Button
export { FloatingChatButton } from './FloatingChatButton'
export type { FloatingChatButtonProps } from './FloatingChatButton'

