import { useEffect, useRef } from 'react'
import { FileText, Book, Sparkles, Bot, Loader2 } from 'lucide-react'
import { AnyMention, MentionType } from './mention.types'
import styles from './MentionDropdown.module.css'

export interface MentionDropdownProps {
  results: AnyMention[]
  selectedIndex: number
  onSelect: (index: number) => void
  onClose: () => void
  loading?: boolean
  query: string
  className?: string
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

export function MentionDropdown({
  results,
  selectedIndex,
  onSelect,
  onClose,
  loading = false,
  query,
  className
}: MentionDropdownProps) {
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
        console.log('🖱️ Click outside detected, closing dropdown')
        onClose()
      }
    }

    // Add a small delay before enabling click-outside detection
    // This prevents the dropdown from closing immediately after opening
    const timer = setTimeout(() => {
      document.addEventListener('mousedown', handleClickOutside)
    }, 100)

    return () => {
      clearTimeout(timer)
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [onClose])

  if (!results.length && !loading) {
    return (
      <div ref={containerRef} className={`${styles.container} ${className || ''}`}>
        <div className={styles.empty}>
          {query ? `No results found for "${query}"` : 'Start typing to search...'}
        </div>
      </div>
    )
  }

  return (
    <div ref={containerRef} className={`${styles.container} ${className || ''}`}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.title}>
          {loading ? 'Searching...' : `${results.length} Result${results.length !== 1 ? 's' : ''}`}
        </div>
        <div className={styles.hint}>
          ↑↓ Navigate • ⏎ Select • Esc Close
        </div>
      </div>

      {/* Results */}
      <div className={styles.results}>
        {loading ? (
          <div className={styles.loading}>
            <Loader2 size={20} className={styles.spinner} />
            <span className={styles.loadingText}>Searching...</span>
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
                className={`${styles.item} ${isSelected ? styles.itemSelected : ''}`}
              >
                <div className={styles.iconWrapper}>
                  <Icon size={16} />
                </div>
                
                <div className={styles.itemContent}>
                  <div className={styles.itemHeader}>
                    <span className={styles.itemLabel}>
                      {item.label}
                    </span>
                    <span className={styles.itemType}>
                      {mentionTypeLabels[item.type]}
                    </span>
                  </div>
                  {item.description && (
                    <div className={styles.itemDescription}>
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

