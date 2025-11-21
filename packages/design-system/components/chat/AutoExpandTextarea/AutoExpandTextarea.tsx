import { useRef, forwardRef } from 'react'
import { useAutoExpand } from './useAutoExpand'
import styles from './AutoExpandTextarea.module.css'

export interface AutoExpandTextareaProps {
  value: string
  onChange: (value: string, cursorPosition?: number) => void
  onKeyDown?: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void
  placeholder?: string
  disabled?: boolean
  minHeight?: number
  maxHeight?: number
  className?: string
}

export const AutoExpandTextarea = forwardRef<HTMLTextAreaElement, AutoExpandTextareaProps>(
  function AutoExpandTextarea(
    {
      value,
      onChange,
      onKeyDown,
      placeholder = 'Type a message...',
      disabled = false,
      minHeight = 24,
      maxHeight = 200,
      className
    },
    forwardedRef
  ) {
    const internalRef = useRef<HTMLTextAreaElement>(null)
    const textareaRef = (forwardedRef as React.RefObject<HTMLTextAreaElement>) || internalRef

    useAutoExpand(textareaRef, {
      value,
      minHeight,
      maxHeight
    })

    return (
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => onChange(e.target.value, e.target.selectionStart)}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        disabled={disabled}
        className={`${styles.textarea} ${className || ''}`}
      />
    )
  }
)

