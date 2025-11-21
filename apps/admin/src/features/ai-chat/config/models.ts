/**
 * Available AI models configuration
 */

export interface Model {
  id: string
  name: string
  provider: string
  description?: string
}

export const AVAILABLE_MODELS: Model[] = [
  {
    id: 'auto',
    name: 'Auto Select',
    provider: 'auto',
    description: 'Automatically select the best model'
  },
  {
    id: 'openai-gpt-4o',
    name: 'GPT-4o',
    provider: 'openai',
    description: 'Most capable OpenAI model'
  },
  {
    id: 'openai-gpt-4o-mini',
    name: 'GPT-4o Mini',
    provider: 'openai',
    description: 'Fast and efficient'
  },
  {
    id: 'claude-3-5-sonnet',
    name: 'Claude 3.5 Sonnet',
    provider: 'claude',
    description: 'Balanced performance'
  },
  {
    id: 'claude-3-5-haiku',
    name: 'Claude 3.5 Haiku',
    provider: 'claude',
    description: 'Fast and affordable'
  }
]

export const DEFAULT_MODEL = 'auto'


