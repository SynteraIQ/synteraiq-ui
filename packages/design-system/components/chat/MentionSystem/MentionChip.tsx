import { X, FileText, Book, Sparkles, Bot } from 'lucide-react'
import { AnyMention, MentionType } from './mention.types'
import styles from './MentionChip.module.css'

export interface MentionChipProps {
  mention: AnyMention
  onRemove: (id: string) => void
  className?: string
}

const mentionIcons: Record<MentionType, React.ReactNode> = {
  file: <FileText size={14} />,
  document: <Book size={14} />,
  model: <Sparkles size={14} />,
  agent: <Bot size={14} />
}

export function MentionChip({ mention, onRemove, className }: MentionChipProps) {
  const chipClassName = `${styles.chip} ${styles[`chip${mention.type.charAt(0).toUpperCase() + mention.type.slice(1)}`]} ${className || ''}`
  
  return (
    <div className={chipClassName}>
      {mentionIcons[mention.type]}
      <span className={styles.label}>{mention.label}</span>
      <button
        className={styles.removeButton}
        onClick={() => onRemove(mention.id)}
        aria-label={`Remove ${mention.label}`}
      >
        <X size={14} />
      </button>
    </div>
  )
}


