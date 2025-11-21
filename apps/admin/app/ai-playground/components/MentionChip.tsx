'use client'

import { X, FileText, Book, Sparkles, Bot } from 'lucide-react'
import { AnyMention, MentionType } from '../types/mention.types'

interface MentionChipProps {
  mention: AnyMention
  onRemove: (id: string) => void
}

const mentionIcons: Record<MentionType, React.ReactNode> = {
  file: <FileText size={14} />,
  document: <Book size={14} />,
  model: <Sparkles size={14} />,
  agent: <Bot size={14} />
}

const mentionColors: Record<MentionType, { bg: string; text: string; border: string }> = {
  file: {
    bg: 'rgba(59, 130, 246, 0.1)',
    text: 'rgb(59, 130, 246)',
    border: 'rgba(59, 130, 246, 0.3)'
  },
  document: {
    bg: 'rgba(16, 185, 129, 0.1)',
    text: 'rgb(16, 185, 129)',
    border: 'rgba(16, 185, 129, 0.3)'
  },
  model: {
    bg: 'rgba(168, 85, 247, 0.1)',
    text: 'rgb(168, 85, 247)',
    border: 'rgba(168, 85, 247, 0.3)'
  },
  agent: {
    bg: 'rgba(249, 115, 22, 0.1)',
    text: 'rgb(249, 115, 22)',
    border: 'rgba(249, 115, 22, 0.3)'
  }
}

export function MentionChip({ mention, onRemove }: MentionChipProps) {
  const colors = mentionColors[mention.type]
  
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.375rem',
        padding: '0.25rem 0.5rem',
        paddingRight: '0.375rem',
        borderRadius: '6px',
        background: colors.bg,
        border: `1px solid ${colors.border}`,
        color: colors.text,
        fontSize: '0.875rem',
        fontWeight: 500,
        transition: 'all 0.15s'
      }}
    >
      {mentionIcons[mention.type]}
      <span style={{ maxWidth: '150px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {mention.label}
      </span>
      <button
        onClick={() => onRemove(mention.id)}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '0.125rem',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          color: colors.text,
          opacity: 0.7,
          transition: 'opacity 0.15s',
          borderRadius: '3px'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.opacity = '1'
          e.currentTarget.style.background = colors.border
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.opacity = '0.7'
          e.currentTarget.style.background = 'none'
        }}
        aria-label={`Remove ${mention.label}`}
      >
        <X size={14} />
      </button>
    </div>
  )
}


