'use client'

import { Select } from '@geist-ui/core'

interface ModelSelectorProps {
  selectedModel: string
  onModelChange: (model: string) => void
}

export function ModelSelector({ selectedModel, onModelChange }: ModelSelectorProps) {
  // LLM providers/models
  const models = [
    { value: 'openai', label: '🤖 OpenAI (GPT-4)' },
    { value: 'claude', label: '🧠 Claude (Anthropic)' },
    { value: 'bedrock', label: '☁️ Bedrock (AWS)' },
    { value: 'auto', label: '⚡ Auto Select' }
  ]

  return (
    <Select
      value={selectedModel}
      onChange={(val) => onModelChange(val as string)}
      placeholder="Select model"
      scale={0.85}
    >
      {models.map((model) => (
        <Select.Option key={model.value} value={model.value}>
          {model.label}
        </Select.Option>
      ))}
    </Select>
  )
}

