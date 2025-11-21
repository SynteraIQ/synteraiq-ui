import type { 
  AnyMention, 
  FileMention, 
  DocumentMention, 
  ModelMention, 
  AgentMention,
  MentionSearchResult,
  MentionType 
} from '@synteraiq/design-system'

/**
 * Search for files in the workspace
 * TODO: Replace with actual file system API when available
 */
export async function searchFiles(query: string): Promise<FileMention[]> {
  // Mock file results for now
  const mockFiles: FileMention[] = [
    {
      id: 'file-1',
      type: 'file',
      label: 'proposal.tsx',
      path: '/src/features/capex/proposals/ui/ProposalList/proposal.tsx',
      extension: 'tsx',
      description: 'Proposal list component'
    },
    {
      id: 'file-2',
      type: 'file',
      label: 'chat-api.ts',
      path: '/src/features/capex/proposals/api/chat-api.ts',
      extension: 'ts',
      description: 'Chat API utilities'
    },
    {
      id: 'file-3',
      type: 'file',
      label: 'types.ts',
      path: '/src/features/knowledge/model/types.ts',
      extension: 'ts',
      description: 'Knowledge types definitions'
    },
    {
      id: 'file-4',
      type: 'file',
      label: 'IQPanelWrapper.tsx',
      path: '/src/ui/IQPanelWrapper/IQPanelWrapper.tsx',
      extension: 'tsx',
      description: 'IQ Panel wrapper component'
    }
  ]

  const filtered = mockFiles.filter(file => 
    file.label.toLowerCase().includes(query.toLowerCase()) ||
    file.path.toLowerCase().includes(query.toLowerCase())
  )

  return filtered.slice(0, 5)
}

/**
 * Search for documents in the knowledge base
 * Integrates with existing knowledge API
 */
export async function searchDocuments(query: string): Promise<DocumentMention[]> {
  if (!query || query.length < 2) {
    return []
  }

  try {
    // Use the existing knowledge API
    const response = await fetch('/api/knowledge/documents/list', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        search_query: query,
        page: 1,
        page_size: 5
      })
    })

    if (!response.ok) {
      console.error('Failed to search documents:', response.statusText)
      return []
    }

    const data = await response.json()
    const documents = data.documents || []

    return documents.map((doc: any) => ({
      id: `doc-${doc.doc_id}`,
      type: 'document' as const,
      label: doc.title || doc.filename || 'Untitled Document',
      doc_id: doc.doc_id,
      title: doc.title,
      description: doc.description || `${doc.file_type} document`,
      topics: doc.topics || [],
      tags: doc.tags || []
    }))
  } catch (error) {
    console.error('Error searching documents:', error)
    return []
  }
}

/**
 * Get available models
 */
export async function searchModels(query: string): Promise<ModelMention[]> {
  const allModels: ModelMention[] = [
    {
      id: 'model-auto',
      type: 'model',
      label: 'Auto Select',
      model_id: 'auto',
      provider: 'auto',
      description: 'Automatically select the best model'
    },
    {
      id: 'model-gpt4o',
      type: 'model',
      label: 'GPT-4o',
      model_id: 'openai-gpt-4o',
      provider: 'openai',
      description: 'Most capable OpenAI model'
    },
    {
      id: 'model-gpt4o-mini',
      type: 'model',
      label: 'GPT-4o Mini',
      model_id: 'openai-gpt-4o-mini',
      provider: 'openai',
      description: 'Fast and efficient'
    },
    {
      id: 'model-claude-sonnet',
      type: 'model',
      label: 'Claude 3.5 Sonnet',
      model_id: 'claude-3-5-sonnet',
      provider: 'claude',
      description: 'Balanced performance'
    },
    {
      id: 'model-claude-haiku',
      type: 'model',
      label: 'Claude 3.5 Haiku',
      model_id: 'claude-3-5-haiku',
      provider: 'claude',
      description: 'Fast and affordable'
    }
  ]

  const filtered = allModels.filter(model =>
    model.label.toLowerCase().includes(query.toLowerCase()) ||
    model.provider.toLowerCase().includes(query.toLowerCase())
  )

  return filtered
}

/**
 * Get available agents
 */
export async function searchAgents(query: string): Promise<AgentMention[]> {
  const allAgents: AgentMention[] = [
    {
      id: 'agent-general',
      type: 'agent',
      label: 'General Assistant',
      agent_type: 'general',
      description: 'General purpose AI assistant'
    },
    {
      id: 'agent-budget',
      type: 'agent',
      label: 'Budget Analyst',
      agent_type: 'budget',
      description: 'Specialized in budget analysis'
    },
    {
      id: 'agent-approval',
      type: 'agent',
      label: 'Approval Manager',
      agent_type: 'approval',
      description: 'Handles approval workflows'
    },
    {
      id: 'agent-workflow',
      type: 'agent',
      label: 'Workflow Engineer',
      agent_type: 'workflow',
      description: 'Manages workflow automation'
    },
    {
      id: 'agent-data',
      type: 'agent',
      label: 'Data Analyst',
      agent_type: 'data',
      description: 'Data analysis and insights'
    }
  ]

  const filtered = allAgents.filter(agent =>
    agent.label.toLowerCase().includes(query.toLowerCase()) ||
    agent.description?.toLowerCase().includes(query.toLowerCase())
  )

  return filtered
}

/**
 * Search all mention types
 * This is the main function used by the ChatInput component
 */
export async function searchMentions(
  query: string, 
  types?: MentionType[]
): Promise<MentionSearchResult> {
  const searchTypes = types || ['file', 'document', 'model', 'agent']
  const results: AnyMention[] = []

  // Search in parallel
  const searches = []

  if (searchTypes.includes('file')) {
    searches.push(searchFiles(query))
  }
  if (searchTypes.includes('document')) {
    searches.push(searchDocuments(query))
  }
  if (searchTypes.includes('model')) {
    searches.push(searchModels(query))
  }
  if (searchTypes.includes('agent')) {
    searches.push(searchAgents(query))
  }

  const allResults = await Promise.all(searches)
  
  // Flatten and combine results
  allResults.forEach(typeResults => {
    results.push(...typeResults)
  })

  return {
    items: results,
    total: results.length,
    query
  }
}


