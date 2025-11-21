import { useState, useCallback, useEffect } from 'react'
import { AnyMention, MentionSearchResult, MentionType } from './mention.types'

export interface UseMentionsOptions {
  onSearch?: (query: string, types?: MentionType[]) => Promise<MentionSearchResult>
  debounceMs?: number
}

export interface UseMentionsResult {
  mentions: AnyMention[]
  addMention: (mention: AnyMention) => void
  removeMention: (id: string) => void
  clearMentions: () => void
  
  // For autocomplete
  showAutocomplete: boolean
  autocompleteQuery: string
  autocompleteResults: AnyMention[]
  autocompleteLoading: boolean
  selectedIndex: number
  
  // Actions
  handleInputChange: (value: string, cursorPosition: number) => void
  selectAutocompleteItem: (index: number) => void
  closeAutocomplete: () => void
  moveAutocompleteSelection: (direction: 'up' | 'down') => void
}

/**
 * Hook to manage @ mentions state and autocomplete behavior
 * Generic implementation that works with any search function
 */
export function useMentions(options: UseMentionsOptions = {}): UseMentionsResult {
  const { onSearch, debounceMs = 150 } = options
  
  const [mentions, setMentions] = useState<AnyMention[]>([])
  const [showAutocomplete, setShowAutocomplete] = useState(false)
  const [autocompleteQuery, setAutocompleteQuery] = useState('')
  const [autocompleteResults, setAutocompleteResults] = useState<AnyMention[]>([])
  const [autocompleteLoading, setAutocompleteLoading] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(0)


  const addMention = useCallback((mention: AnyMention) => {
    setMentions(prev => {
      // Prevent duplicates
      if (prev.some(m => m.id === mention.id)) {
        return prev
      }
      return [...prev, mention]
    })
  }, [])

  const removeMention = useCallback((id: string) => {
    setMentions(prev => prev.filter(m => m.id !== id))
  }, [])

  const clearMentions = useCallback(() => {
    setMentions([])
  }, [])

  const closeAutocomplete = useCallback(() => {
    setShowAutocomplete(false)
    setAutocompleteQuery('')
    setAutocompleteResults([])
    setSelectedIndex(0)
  }, [])

  /**
   * Detects @ mentions in the input and triggers autocomplete
   */
  const handleInputChange = useCallback((value: string, cursorPosition: number) => {
    // Find @ symbol before cursor
    const textBeforeCursor = value.substring(0, cursorPosition)
    const lastAtIndex = textBeforeCursor.lastIndexOf('@')

    if (lastAtIndex === -1) {
      setShowAutocomplete(false)
      return
    }

    // Check if there's a space after the @ (which would end the mention)
    const textAfterAt = textBeforeCursor.substring(lastAtIndex + 1)
    if (textAfterAt.includes(' ')) {
      setShowAutocomplete(false)
      return
    }

    // Check if @ is at start or preceded by space
    const charBeforeAt = lastAtIndex > 0 ? textBeforeCursor[lastAtIndex - 1] : ' '
    if (charBeforeAt !== ' ' && lastAtIndex !== 0) {
      setShowAutocomplete(false)
      return
    }

    // Valid @ mention detected
    const query = textAfterAt
    setAutocompleteQuery(query)
    setShowAutocomplete(true)
    setSelectedIndex(0)
  }, [])

  /**
   * Search for mentions when query changes
   */
  useEffect(() => {
    if (!showAutocomplete || !onSearch) {
      return
    }

    const search = async () => {
      setAutocompleteLoading(true)
      try {
        const results = await onSearch(autocompleteQuery)
        setAutocompleteResults(results.items)
      } catch (error) {
        console.error('Error searching mentions:', error)
        setAutocompleteResults([])
      } finally {
        setAutocompleteLoading(false)
      }
    }

    // Debounce search
    const timer = setTimeout(search, debounceMs)
    return () => clearTimeout(timer)
  }, [autocompleteQuery, showAutocomplete, onSearch, debounceMs])

  const selectAutocompleteItem = useCallback((index: number) => {
    const item = autocompleteResults[index]
    if (item) {
      addMention(item)
      closeAutocomplete()
    }
  }, [autocompleteResults, addMention, closeAutocomplete])

  const moveAutocompleteSelection = useCallback((direction: 'up' | 'down') => {
    setSelectedIndex(prev => {
      if (direction === 'up') {
        return prev > 0 ? prev - 1 : autocompleteResults.length - 1
      } else {
        return prev < autocompleteResults.length - 1 ? prev + 1 : 0
      }
    })
  }, [autocompleteResults.length])

  return {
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
  }
}

