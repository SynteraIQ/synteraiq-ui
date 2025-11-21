import { useEffect, RefObject } from 'react'

interface UseAutoExpandTextareaOptions {
  minHeight?: number
  maxHeight?: number
  value: string
}

/**
 * Hook to auto-expand textarea based on content
 * Matches Cursor's behavior of growing the input as user types
 */
export function useAutoExpandTextarea(
  textareaRef: RefObject<HTMLTextAreaElement | null>,
  options: UseAutoExpandTextareaOptions
) {
  const { minHeight = 24, maxHeight = 200, value } = options

  useEffect(() => {
    const textarea = textareaRef.current
    if (!textarea) return

    // Reset height to minHeight to get accurate scrollHeight
    textarea.style.height = `${minHeight}px`

    // Calculate new height based on content
    const scrollHeight = textarea.scrollHeight
    const newHeight = Math.min(Math.max(scrollHeight, minHeight), maxHeight)

    // Apply new height
    textarea.style.height = `${newHeight}px`

    // Enable/disable overflow based on whether we hit max height
    if (scrollHeight > maxHeight) {
      textarea.style.overflowY = 'auto'
    } else {
      textarea.style.overflowY = 'hidden'
    }
  }, [value, minHeight, maxHeight, textareaRef])
}

