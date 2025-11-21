'use client'

import { useRef, useCallback, useEffect, KeyboardEvent, useState } from 'react'
import { Send, Square, Paperclip, AtSign, ChevronDown } from 'lucide-react'
import { MentionChip } from './MentionChip'
import { MentionAutocomplete } from './MentionAutocomplete'
import { useMentions } from '../hooks/useMentions'
import { useAutoExpandTextarea } from '../hooks/useAutoExpandTextarea'
import { AnyMention } from '../types/mention.types'

interface CursorChatInputProps {
  value: string
  onChange: (value: string) => void
  onSend: (mentions: AnyMention[]) => void
  onStop?: () => void
  isLoading: boolean
  selectedModel: string
  onModelChange: (modelId: string) => void
}

export function CursorChatInput({
  value,
  onChange,
  onSend,
  onStop,
  isLoading,
  selectedModel,
  onModelChange
}: CursorChatInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const [improveEnabled, setImproveEnabled] = useState(false)
  const [showModelDropdown, setShowModelDropdown] = useState(false)
  
  const {
    mentions,
    addMention,
    removeMention,
    clearMentions,
    showAutocomplete,
    autocompleteQuery,
    autocompleteResults,
    autocompleteLoading,
    selectedIndex,
    handleInputChange,
    selectAutocompleteItem,
    closeAutocomplete,
    moveAutocompleteSelection
  } = useMentions()

  // Auto-expand textarea
  useAutoExpandTextarea(textareaRef, {
    value,
    minHeight: 60,
    maxHeight: 200
  })

  const models = [
    { id: 'auto', name: 'Auto Select' },
    { id: 'openai-gpt-4o', name: 'GPT-4o' },
    { id: 'openai-gpt-4o-mini', name: 'GPT-4o Mini' },
    { id: 'claude-3-5-sonnet', name: 'Claude 3.5 Sonnet' },
    { id: 'claude-3-5-haiku', name: 'Claude 3.5 Haiku' }
  ]

  const selectedModelData = models.find(m => m.id === selectedModel) || models[0]

  const handleTextareaChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value
    const cursorPosition = e.target.selectionStart || 0
    onChange(newValue)
    handleInputChange(newValue, cursorPosition)
  }, [onChange, handleInputChange])

  const handleKeyDown = useCallback((e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (showAutocomplete) {
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        moveAutocompleteSelection('down')
        return
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault()
        moveAutocompleteSelection('up')
        return
      }
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault()
        selectAutocompleteItem(selectedIndex)
        return
      }
      if (e.key === 'Escape') {
        e.preventDefault()
        closeAutocomplete()
        return
      }
    }

    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      if (value.trim() && !isLoading) {
        handleSend()
      }
      return
    }

    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault()
      if (value.trim() && !isLoading) {
        handleSend()
      }
      return
    }
  }, [showAutocomplete, value, isLoading, moveAutocompleteSelection, selectAutocompleteItem, selectedIndex, closeAutocomplete])

  const handleSend = useCallback(() => {
    if (value.trim() && !isLoading) {
      onSend(mentions)
      onChange('')
      clearMentions()
      closeAutocomplete()
    }
  }, [value, isLoading, mentions, onSend, onChange, clearMentions, closeAutocomplete])

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      {/* Main input container */}
      <div
        style={{
          position: 'relative',
          border: '2px solid #6366f1',
          borderRadius: '16px',
          background: 'var(--geist-background)',
          padding: '1.25rem',
          minHeight: '140px',
          boxShadow: '0 4px 12px rgba(99, 102, 241, 0.15)',
          transition: 'all 0.2s ease'
        }}
      >
        {/* Header: "Chat with" */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.375rem',
          marginBottom: '0.75rem',
          color: 'var(--accents-5)',
          fontSize: '0.875rem',
          fontWeight: 500
        }}>
          <AtSign size={16} />
          <span>Chat with</span>
        </div>

        {/* Mentions chips */}
        {mentions.length > 0 && (
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.5rem',
            marginBottom: '0.75rem'
          }}>
            {mentions.map(mention => (
              <MentionChip
                key={mention.id}
                mention={mention}
                onRemove={removeMention}
              />
            ))}
          </div>
        )}

        {/* Large @ symbol and input area */}
        <div style={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: '0.75rem',
          marginBottom: '1rem'
        }}>
        

          {/* Textarea */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <textarea
              ref={textareaRef}
              value={value}
              onChange={handleTextareaChange}
              onKeyDown={handleKeyDown}
              placeholder=""
              disabled={isLoading}
              style={{
                width: '100%',
                border: 'none',
                outline: 'none',
                fontSize: '1rem',
                resize: 'none',
                background: 'transparent',
                minHeight: '60px',
                padding: 0,
                fontFamily: 'var(--font-sans)',
                lineHeight: '1.5',
                color: 'var(--geist-foreground)',
                overflowY: 'auto'
              }}
            />
          </div>
        </div>

        {/* Bottom controls row */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem'
        }}>
          {/* Left controls: Attachment + Improve */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <button
              style={{
                display: 'flex',
                alignItems: 'center',
                padding: '0.5rem',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: 'var(--accents-5)',
                transition: 'color 0.15s ease',
                borderRadius: '6px'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = 'var(--geist-foreground)'
                e.currentTarget.style.background = 'var(--accents-1)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = 'var(--accents-5)'
                e.currentTarget.style.background = 'none'
              }}
            >
              <Paperclip size={20} />
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontSize: '0.875rem', color: 'var(--geist-foreground)', fontWeight: 500 }}>
                Improve
              </span>
              <button
                onClick={() => setImproveEnabled(!improveEnabled)}
                style={{
                  position: 'relative',
                  width: '44px',
                  height: '24px',
                  borderRadius: '12px',
                  border: 'none',
                  cursor: 'pointer',
                  background: improveEnabled ? 'var(--geist-success)' : 'var(--accents-2)',
                  transition: 'background 0.2s ease',
                  padding: 0
                }}
              >
                <div style={{
                  position: 'absolute',
                  top: '2px',
                  left: improveEnabled ? '22px' : '2px',
                  width: '20px',
                  height: '20px',
                  borderRadius: '10px',
                  background: 'var(--geist-background)',
                  transition: 'left 0.2s ease',
                  boxShadow: 'var(--shadow-small)'
                }} />
                {improveEnabled && (
                  <span style={{
                    position: 'absolute',
                    left: '6px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    fontSize: '0.625rem',
                    fontWeight: 600,
                    color: 'var(--geist-background)'
                  }}>
                    ON
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Right controls: Model selector + Send button */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            {/* Model Selector */}
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => setShowModelDropdown(!showModelDropdown)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.625rem 1rem',
                  background: 'var(--geist-foreground)',
                  color: 'var(--geist-background)',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '0.875rem',
                  fontWeight: 500,
                  transition: 'opacity 0.15s ease',
                  boxShadow: 'var(--shadow-small)'
                }}
                onMouseEnter={(e) => e.currentTarget.style.opacity = '0.85'}
                onMouseLeave={(e) => e.currentTarget.style.opacity = '1'}
              >
                <span style={{ fontSize: '0.5rem' }}>●</span>
                <span>{selectedModelData.name}</span>
                <ChevronDown size={16} />
              </button>

              {/* Model Dropdown */}
              {showModelDropdown && (
                <div
                  style={{
                    position: 'absolute',
                    bottom: '100%',
                    right: 0,
                    marginBottom: '0.5rem',
                    minWidth: '200px',
                    background: 'var(--geist-background)',
                    border: '1px solid var(--accents-2)',
                    borderRadius: '8px',
                    boxShadow: 'var(--shadow-large)',
                    zIndex: 1000,
                    overflow: 'hidden'
                  }}
                >
                  {models.map((model) => (
                    <button
                      key={model.id}
                      onClick={() => {
                        onModelChange(model.id)
                        setShowModelDropdown(false)
                      }}
                      style={{
                        width: '100%',
                        padding: '0.75rem 1rem',
                        textAlign: 'left',
                        background: model.id === selectedModel ? 'var(--accents-1)' : 'transparent',
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: '0.875rem',
                        color: 'var(--geist-foreground)',
                        transition: 'background 0.15s ease',
                        fontWeight: model.id === selectedModel ? 500 : 400
                      }}
                      onMouseEnter={(e) => {
                        if (model.id !== selectedModel) {
                          e.currentTarget.style.background = 'var(--accents-1)'
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (model.id !== selectedModel) {
                          e.currentTarget.style.background = 'transparent'
                        }
                      }}
                    >
                      {model.name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Send/Stop Button */}
            {isLoading ? (
              <button
                onClick={onStop}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '44px',
                  height: '44px',
                  background: '#ef4444',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  transition: 'background 0.2s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = '#dc2626'}
                onMouseLeave={(e) => e.currentTarget.style.background = '#ef4444'}
              >
                <Square size={18} fill="white" />
              </button>
            ) : (
              <button
                onClick={handleSend}
                disabled={!value.trim() || isLoading}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '44px',
                  height: '44px',
                  background: (!value.trim() || isLoading) ? '#d1d5db' : '#6366f1',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: (!value.trim() || isLoading) ? 'not-allowed' : 'pointer',
                  transition: 'background 0.2s'
                }}
                onMouseEnter={(e) => {
                  if (value.trim() && !isLoading) {
                    e.currentTarget.style.background = '#4f46e5'
                  }
                }}
                onMouseLeave={(e) => {
                  if (value.trim() && !isLoading) {
                    e.currentTarget.style.background = '#6366f1'
                  }
                }}
              >
                <Send size={18} />
              </button>
            )}
          </div>
        </div>

        {/* Autocomplete dropdown */}
        {showAutocomplete && (
          <MentionAutocomplete
            results={autocompleteResults}
            selectedIndex={selectedIndex}
            onSelect={selectAutocompleteItem}
            onClose={closeAutocomplete}
            loading={autocompleteLoading}
            query={autocompleteQuery}
          />
        )}
      </div>

      {/* Helper text */}
      <div style={{
        textAlign: 'center',
        fontSize: '0.875rem',
        color: '#6366f1',
        marginTop: '1rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '0.5rem'
      }}>
        <span style={{ fontSize: '1.25rem' }}>🚀</span>
        <span>Try typing @ to chat with a specific view, label, concept or asset</span>
      </div>
    </div>
  )
}
