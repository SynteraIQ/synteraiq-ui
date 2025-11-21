'use client'

import { useEffect, useRef } from 'react'
import { FileText, Book, Sparkles, Bot, Loader2 } from 'lucide-react'
import { AnyMention, MentionType } from '../types/mention.types'

interface MentionAutocompleteProps {
  results: AnyMention[]
  selectedIndex: number
  onSelect: (index: number) => void
  onClose: () => void
  loading?: boolean
  query: string
}

const mentionIcons: Record<MentionType, React.ComponentType<{ size?: number; className?: string }>> = {
  file: FileText,
  document: Book,
  model: Sparkles,
  agent: Bot
}

const mentionTypeLabels: Record<MentionType, string> = {
  file: 'File',
  document: 'Document',
  model: 'Model',
  agent: 'Agent'
}

export function MentionAutocomplete({
  results,
  selectedIndex,
  onSelect,
  onClose,
  loading = false,
  query
}: MentionAutocompleteProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const selectedItemRef = useRef<HTMLDivElement>(null)

  // Scroll selected item into view
  useEffect(() => {
    if (selectedItemRef.current) {
      selectedItemRef.current.scrollIntoView({
        block: 'nearest',
        behavior: 'smooth'
      })
    }
  }, [selectedIndex])

  // Close on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        onClose()
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [onClose])

  if (!results.length && !loading) {
    return (
      <div
        ref={containerRef}
        style={{
          position: 'absolute',
          bottom: '100%',
          left: 0,
          marginBottom: '0.5rem',
          minWidth: '400px',
          maxWidth: '500px',
          background: 'var(--background)',
          border: '1px solid var(--accents-2)',
          borderRadius: '12px',
          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.12)',
          zIndex: 1000,
          padding: '1rem'
        }}
      >
        <div style={{ 
          textAlign: 'center', 
          color: 'var(--accents-5)',
          fontSize: '0.875rem'
        }}>
          {query ? `No results found for "${query}"` : 'Start typing to search...'}
        </div>
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      style={{
        position: 'absolute',
        bottom: '100%',
        left: 0,
        marginBottom: '0.5rem',
        minWidth: '400px',
        maxWidth: '500px',
        background: 'var(--background)',
        border: '1px solid var(--accents-2)',
        borderRadius: '12px',
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.12)',
        zIndex: 1000,
        maxHeight: '350px',
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      {/* Header */}
      <div style={{
        padding: '0.75rem 1rem',
        borderBottom: '1px solid var(--accents-2)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div style={{ 
          fontSize: '0.75rem',
          fontWeight: 600,
          textTransform: 'uppercase',
          color: 'var(--accents-6)',
          letterSpacing: '0.5px'
        }}>
          {loading ? 'Searching...' : `${results.length} Result${results.length !== 1 ? 's' : ''}`}
        </div>
        <div style={{ 
          fontSize: '0.75rem',
          color: 'var(--accents-5)'
        }}>
          ↑↓ Navigate • ⏎ Select • Esc Close
        </div>
      </div>

      {/* Results */}
      <div style={{
        overflowY: 'auto',
        padding: '0.5rem'
      }}>
        {loading ? (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2rem',
            gap: '0.75rem',
            color: 'var(--accents-5)'
          }}>
            <Loader2 size={20} style={{ animation: 'spin 1s linear infinite' }} />
            <span style={{ fontSize: '0.875rem' }}>Searching...</span>
          </div>
        ) : (
          results.map((item, index) => {
            const Icon = mentionIcons[item.type]
            const isSelected = index === selectedIndex
            
            return (
              <div
                key={item.id}
                ref={isSelected ? selectedItemRef : null}
                onClick={() => onSelect(index)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: '0.75rem',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  background: isSelected ? 'var(--accents-1)' : 'transparent',
                  transition: 'all 0.15s',
                  border: isSelected ? '1px solid var(--accents-3)' : '1px solid transparent'
                }}
                onMouseEnter={(e) => {
                  if (!isSelected) {
                    e.currentTarget.style.background = 'var(--accents-1)'
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isSelected) {
                    e.currentTarget.style.background = 'transparent'
                  }
                }}
              >
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '32px',
                  height: '32px',
                  borderRadius: '6px',
                  background: 'var(--accents-2)',
                  color: 'var(--accents-7)',
                  flexShrink: 0
                }}>
                  <Icon size={16} />
                </div>
                
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    marginBottom: '0.125rem'
                  }}>
                    <span style={{
                      fontSize: '0.875rem',
                      fontWeight: 500,
                      color: 'var(--accents-8)',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap'
                    }}>
                      {item.label}
                    </span>
                    <span style={{
                      fontSize: '0.75rem',
                      color: 'var(--accents-5)',
                      padding: '0.125rem 0.375rem',
                      background: 'var(--accents-2)',
                      borderRadius: '4px',
                      flexShrink: 0
                    }}>
                      {mentionTypeLabels[item.type]}
                    </span>
                  </div>
                  {item.description && (
                    <div style={{
                      fontSize: '0.75rem',
                      color: 'var(--accents-6)',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap'
                    }}>
                      {item.description}
                    </div>
                  )}
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}


