import React, { useRef, useState, useCallback, useEffect } from 'react'
import { Send, Square, Sparkles, ChevronDown, Paperclip } from 'lucide-react'
import { AutoExpandTextarea } from '../AutoExpandTextarea'
import { MentionChip } from '../MentionSystem/MentionChip'
import { MentionDropdown } from '../MentionSystem/MentionDropdown'
import { ActionBar } from '../ActionBar'
import type { AnyMention } from '../MentionSystem/mention.types'
import type { ActionConfig } from '../ActionBar/ActionBar'
import styles from './ChatInput.module.css'

export interface ModelOption {
  id: string
  label: string
  description?: string
}

export interface ChatInputProps {
  value: string
  onChange: (value: string) => void
  onSubmit: () => void
  onStop?: () => void
  placeholder?: string
  disabled?: boolean
  isLoading?: boolean
  
  // Mentions
  mentions?: AnyMention[]
  onMentionAdd?: (mention: AnyMention) => void
  onMentionRemove?: (mentionId: string) => void
  onMentionSearch?: (query: string, type?: string) => Promise<AnyMention[]>
  showMentionAutocomplete?: boolean
  mentionAutocompleteResults?: AnyMention[]
  selectedMentionIndex?: number
  onMentionSelect?: (index: number) => void
  onMentionAutocompleteClose?: () => void
  mentionAutocompleteLoading?: boolean
  mentionAutocompleteQuery?: string
  
  // Model selector
  selectedModel?: ModelOption
  models?: ModelOption[]
  onModelChange?: (model: ModelOption) => void
  
  // Improve toggle
  improveEnabled?: boolean
  onImproveToggle?: (enabled: boolean) => void
  
  // Actions
  actions?: ActionConfig[]
  
  // Attachment
  onAttachmentClick?: () => void
  
  // Auto-expand options
  minHeight?: number
  maxHeight?: number
  
  // Custom class
  className?: string
}

export function ChatInput({
  value,
  onChange,
  onSubmit,
  onStop,
  placeholder = 'What are you trying to accomplish?',
  disabled = false,
  isLoading = false,
  
  mentions = [],
  onMentionAdd,
  onMentionRemove,
  onMentionSearch,
  showMentionAutocomplete = false,
  mentionAutocompleteResults = [],
  selectedMentionIndex = 0,
  onMentionSelect,
  onMentionAutocompleteClose,
  mentionAutocompleteLoading = false,
  mentionAutocompleteQuery = '',
  
  selectedModel,
  models = [],
  onModelChange,
  
  improveEnabled = false,
  onImproveToggle,
  
  actions = [],
  
  onAttachmentClick,
  
  minHeight = 60,
  maxHeight = 200,
  
  className,
}: ChatInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const [showModelDropdown, setShowModelDropdown] = useState(false)
  const modelDropdownRef = useRef<HTMLDivElement>(null)
  
  // Handle submit
  const handleSubmit = useCallback(() => {
    if (disabled || isLoading || !value.trim()) return
    onSubmit()
  }, [disabled, isLoading, value, onSubmit])
  
  // Handle keyboard shortcuts
  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Cmd/Ctrl + Enter to submit
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault()
      handleSubmit()
    }
    
    // Escape to close autocomplete
    if (e.key === 'Escape' && showMentionAutocomplete) {
      e.preventDefault()
      onMentionAutocompleteClose?.()
    }
  }, [handleSubmit, showMentionAutocomplete, onMentionAutocompleteClose])
  
  // Close model dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (modelDropdownRef.current && !modelDropdownRef.current.contains(e.target as Node)) {
        setShowModelDropdown(false)
      }
    }
    
    if (showModelDropdown) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [showModelDropdown])
  
  const canSubmit = !disabled && !isLoading && value.trim().length > 0
  
  return (
    <div className={className}>
      <div className={styles.container}>
        {/* Mentions */}
        {mentions.length > 0 && (
          <div className={styles.mentionsContainer}>
            {mentions.map((mention) => (
              <MentionChip
                key={mention.id}
                mention={mention}
                onRemove={onMentionRemove || (() => {})}
              />
            ))}
          </div>
        )}
        
        {/* Input area */}
        <div className={styles.inputArea}>
          <AutoExpandTextarea
            ref={textareaRef}
            value={value}
            onChange={onChange}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            disabled={disabled}
            minHeight={minHeight}
            maxHeight={maxHeight}
          />
        </div>
        
        {/* Bottom controls bar - Always fixed at bottom */}
        <div className={styles.bottomControls}>
          {/* Left side - Attachment */}
          <div className={styles.leftControls}>
            {onAttachmentClick && (
              <button
                className={styles.attachmentButton}
                onClick={onAttachmentClick}
                disabled={disabled}
                aria-label="Attach file"
              >
                <Paperclip className={styles.attachmentIcon} />
              </button>
            )}
          </div>
          
          {/* Right side - Improve, Model, Send */}
          <div className={styles.rightControls}>
            {/* Improve toggle */}
            {onImproveToggle && (
              <button
                className={`${styles.improveToggle} ${improveEnabled ? styles.active : ''}`}
                onClick={() => onImproveToggle(!improveEnabled)}
                disabled={disabled}
              >
                <Sparkles className={styles.improveIcon} />
                <span>Improve</span>
              </button>
            )}
            
            {/* Model selector */}
            {models.length > 0 && onModelChange && (
              <div className={styles.modelSelector} ref={modelDropdownRef}>
                <button
                  className={styles.modelButton}
                  onClick={() => setShowModelDropdown(!showModelDropdown)}
                  disabled={disabled}
                >
                  <span>{selectedModel?.label || 'Select Model'}</span>
                  <ChevronDown className={`${styles.chevron} ${showModelDropdown ? styles.open : ''}`} />
                </button>
                
                {showModelDropdown && (
                  <div className={styles.modelDropdown}>
                    {models.map((model) => (
                      <div
                        key={model.id}
                        className={`${styles.modelOption} ${selectedModel?.id === model.id ? styles.selected : ''}`}
                        onClick={() => {
                          onModelChange(model)
                          setShowModelDropdown(false)
                        }}
                      >
                        <div className={styles.modelOptionLabel}>{model.label}</div>
                        {model.description && (
                          <div className={styles.modelOptionDescription}>{model.description}</div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
            
            {/* Send/Stop button */}
            <button
              className={`${styles.sendButton} ${isLoading ? styles.loading : ''}`}
              onClick={isLoading ? onStop : handleSubmit}
              disabled={!isLoading && !canSubmit}
              aria-label={isLoading ? 'Stop' : 'Send'}
            >
              {isLoading ? (
                <Square className={styles.sendIcon} />
              ) : (
                <Send className={styles.sendIcon} />
              )}
            </button>
          </div>
        </div>
        
        {/* Mention autocomplete */}
        {showMentionAutocomplete && (
          <div className={styles.autocompleteContainer}>
            <MentionDropdown
              results={mentionAutocompleteResults}
              selectedIndex={selectedMentionIndex}
              onSelect={onMentionSelect || (() => {})}
              onClose={onMentionAutocompleteClose || (() => {})}
              loading={mentionAutocompleteLoading}
              query={mentionAutocompleteQuery}
            />
          </div>
        )}
      </div>
      
      {/* Action buttons */}
      {actions.length > 0 && (
        <ActionBar actions={actions} />
      )}
    </div>
  )
}

