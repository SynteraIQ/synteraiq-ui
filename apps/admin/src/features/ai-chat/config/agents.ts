/**
 * Available AI agents configuration
 */

export interface Agent {
  id: string
  name: string
  type: string
  description: string
}

export const AVAILABLE_AGENTS: Agent[] = [
  {
    id: 'general',
    name: 'General Assistant',
    type: 'general',
    description: 'General purpose AI assistant'
  },
  {
    id: 'budget',
    name: 'Budget Analyst',
    type: 'budget',
    description: 'Specialized in budget analysis'
  },
  {
    id: 'approval',
    name: 'Approval Manager',
    type: 'approval',
    description: 'Handles approval workflows'
  },
  {
    id: 'workflow',
    name: 'Workflow Engineer',
    type: 'workflow',
    description: 'Manages workflow automation'
  },
  {
    id: 'data',
    name: 'Data Analyst',
    type: 'data',
    description: 'Data analysis and insights'
  }
]

export const DEFAULT_AGENT = 'general'


