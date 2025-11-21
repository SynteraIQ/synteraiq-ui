'use client'

import { useState, useEffect, useRef } from 'react'
import { Text } from '@geist-ui/core'
import { ChevronDown, Check } from 'lucide-react'

interface Model {
  id: string
  name: string
  provider: string
  description?: string
}

interface ModelSelectorInlineProps {
  selectedModel: string
  onModelChange: (modelId: string) => void
}

export function ModelSelectorInline({ selectedModel, onModelChange }: ModelSelectorInlineProps) {
  const [models, setModels] = useState<Model[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Fetch models from backend
  useEffect(() => {
    const fetchModels = async () => {
      try {
        const response = await fetch('/api/models')
        const data = await response.json()
        setModels(data.models || [])
      } catch (error) {
        console.error('Failed to fetch models:', error)
        // Fallback models
        setModels([
          { id: 'auto', name: 'Auto Select', provider: 'auto', description: 'Automatically select the best model' },
          { id: 'openai-gpt-4o', name: 'GPT-4o', provider: 'openai', description: 'Most capable model' },
          { id: 'openai-gpt-4o-mini', name: 'GPT-4o Mini', provider: 'openai', description: 'Fast and efficient' },
          { id: 'claude-3-5-sonnet', name: 'Claude 3.5 Sonnet', provider: 'claude', description: 'Balanced performance' },
          { id: 'claude-3-5-haiku', name: 'Claude 3.5 Haiku', provider: 'claude', description: 'Fast and affordable' },
        ])
      } finally {
        setIsLoading(false)
      }
    }

    fetchModels()
  }, [])

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen])

  const selectedModelData = models.find(m => m.id === selectedModel) || models[0]

  if (isLoading) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
        padding: '0.5rem 0.75rem',
        borderRadius: '8px',
        background: 'var(--accents-1)',
        cursor: 'pointer',
        fontSize: '0.875rem',
        color: 'var(--accents-6)'
      }}>
        <Text small>Loading models...</Text>
      </div>
    )
  }

  return (
    <div ref={dropdownRef} style={{ position: 'relative' }}>
      {/* Model Selector Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          padding: '0.5rem 0.75rem',
          borderRadius: '8px',
          background: 'var(--accents-1)',
          border: '1px solid var(--accents-2)',
          cursor: 'pointer',
          fontSize: '0.875rem',
          color: 'var(--accents-8)',
          transition: 'all 0.2s',
          whiteSpace: 'nowrap'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = 'var(--accents-2)'
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = 'var(--accents-1)'
        }}
      >
        <span style={{ fontWeight: 500 }}>{selectedModelData?.name || 'Auto Select'}</span>
        <ChevronDown size={16} style={{ opacity: 0.6 }} />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div
          style={{
            position: 'absolute',
            bottom: '100%',
            left: 0,
            marginBottom: '0.5rem',
            minWidth: '280px',
            background: 'var(--background)',
            border: '1px solid var(--accents-2)',
            borderRadius: '12px',
            boxShadow: '0 4px 16px rgba(0, 0, 0, 0.1)',
            zIndex: 1000,
            overflow: 'hidden',
            maxHeight: '400px',
            overflowY: 'auto'
          }}
        >
          <div style={{ padding: '0.5rem' }}>
            <Text small style={{ 
              padding: '0.5rem 0.75rem', 
              color: 'var(--accents-6)',
              fontWeight: 600,
              textTransform: 'uppercase',
              fontSize: '0.75rem',
              letterSpacing: '0.5px'
            }}>
              Select Model
            </Text>
            
            {models.map((model) => {
              const isSelected = model.id === selectedModel
              return (
                <button
                  key={model.id}
                  onClick={() => {
                    onModelChange(model.id)
                    setIsOpen(false)
                  }}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.75rem',
                    borderRadius: '8px',
                    background: isSelected ? 'var(--accents-1)' : 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'all 0.15s',
                    color: 'var(--accents-8)'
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
                  <div style={{ flex: 1 }}>
                    <div style={{ 
                      fontWeight: isSelected ? 600 : 500,
                      fontSize: '0.875rem',
                      marginBottom: '0.25rem'
                    }}>
                      {model.name}
                    </div>
                    {model.description && (
                      <div style={{ 
                        fontSize: '0.75rem',
                        color: 'var(--accents-6)'
                      }}>
                        {model.description}
                      </div>
                    )}
                  </div>
                  {isSelected && (
                    <Check size={18} style={{ color: 'var(--geist-success)', flexShrink: 0 }} />
                  )}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

