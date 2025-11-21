'use client'

import { useState, useRef } from 'react'
import { Button, Toggle, Tooltip } from '@geist-ui/core'
import { Mic, Send } from '@geist-ui/icons'
import { Plus, Paperclip } from 'lucide-react'

interface ChatInputProps {
  value: string
  onChange: (value: string) => void
  onSend: () => void
  isLoading: boolean
}

export function ChatInput({
  value,
  onChange,
  onSend,
  isLoading
}: ChatInputProps) {
  const [isListening, setIsListening] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      onSend()
    }
  }

  const toggleVoiceInput = () => {
    if ('webkitSpeechRecognition' in window) {
      const recognition = new (window as any).webkitSpeechRecognition()
      recognition.continuous = false
      recognition.interimResults = false

      if (!isListening) {
        recognition.start()
        setIsListening(true)

        recognition.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript
          onChange(value + (value ? ' ' : '') + transcript)
          setIsListening(false)
        }

        recognition.onerror = () => {
          setIsListening(false)
        }

        recognition.onend = () => {
          setIsListening(false)
        }
      } else {
        recognition.stop()
        setIsListening(false)
      }
    } else {
      alert('Speech recognition is not supported in your browser')
    }
  }

  return (
    <div>
      <style jsx>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>

      {/* Main input container */}
      <div style={{
        position: 'relative',
        border: '1px solid var(--accents-2)',
        borderRadius: '16px',
        background: 'var(--background)',
        transition: 'border-color 0.2s',
        padding: '0.75rem',
        minHeight: '80px',
        display: 'flex',
        flexDirection: 'column',
        boxSizing: 'border-box'
      }}>
        {/* Top: @ Chat with label */}
        <div style={{
          color: 'var(--accents-5)',
          fontSize: '0.875rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.25rem',
          marginBottom: '0.5rem',
          paddingLeft: '0.25rem'
        }}>
          <span>@</span>
          <span>Chat with</span>
        </div>

        {/* Bottom row: Input area with buttons */}
        <div style={{
          display: 'flex',
          alignItems: 'flex-end',
          gap: '0.5rem',
          width: '100%',
          boxSizing: 'border-box'
        }}>
          {/* Left side buttons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
            <button
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: '0.5rem',
                display: 'flex',
                alignItems: 'center',
                color: 'var(--accents-5)',
                flexShrink: 0
              }}
              onClick={() => {
                console.log('Open attachments')
              }}
            >
              <Plus size={20} strokeWidth={2} />
            </button>

            <Tooltip text="Attach files">
              <button
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '0.5rem',
                  display: 'flex',
                  alignItems: 'center',
                  color: 'var(--accents-5)'
                }}
              >
                <Paperclip size={20} strokeWidth={2} />
              </button>
            </Tooltip>
          </div>

          {/* Textarea */}
          <div style={{
            flex: 1,
            position: 'relative',
            minWidth: 0,
            display: 'flex',
            alignItems: 'center'
          }}>
            <textarea
              ref={textareaRef}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="What are you trying to accomplish?"
              disabled={isLoading}
              style={{
                width: '100%',
                border: 'none',
                outline: 'none',
                fontSize: '1rem',
                resize: 'none',
                background: 'transparent',
                minHeight: '40px',
                maxHeight: '200px',
                paddingLeft: '0.5rem',
                paddingTop: '0.5rem',
                paddingRight: '0.5rem',
                paddingBottom: '0.5rem',
                fontFamily: 'inherit',
                lineHeight: '1.5',
                color: 'var(--accents-8)',
                boxSizing: 'border-box'
              }}
            />
          </div>

          {/* Right side buttons */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            flexShrink: 0
          }}>
            {/* Voice input */}
            <Tooltip text={isListening ? 'Listening...' : 'Voice input'}>
              <button
                onClick={toggleVoiceInput}
                disabled={isLoading}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '0.5rem',
                  display: 'flex',
                  alignItems: 'center',
                  color: isListening ? 'var(--error)' : 'var(--accents-5)',
                  transition: 'color 0.2s',
                  flexShrink: 0
                }}
              >
                <Mic size={20} />
              </button>
            </Tooltip>

            {/* Send button */}
            <button
              onClick={onSend}
              disabled={!value.trim() || isLoading}
              style={{
                background: (!value.trim() || isLoading) ? 'var(--accents-2)' : 'var(--geist-success)',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: (!value.trim() || isLoading) ? 'not-allowed' : 'pointer',
                padding: '0.5rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                minWidth: '36px',
                minHeight: '36px',
                flexShrink: 0,
                transition: 'all 0.2s'
              }}
            >
              {isLoading ? (
                <div style={{
                  width: '16px',
                  height: '16px',
                  border: '2px solid rgba(255,255,255,0.3)',
                  borderTopColor: 'white',
                  borderRadius: '50%',
                  animation: 'spin 0.6s linear infinite'
                }} />
              ) : (
                <Send size={18} />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Hint text below the input box */}
      <div style={{
        textAlign: 'center',
        fontSize: '0.75rem',
        color: 'var(--accents-5)',
        marginTop: '0.75rem',
        padding: '0 1rem'
      }}>
        🚀 Try typing @ to chat with a specific view, label, concept or asset
      </div>
    </div>
  )
}
