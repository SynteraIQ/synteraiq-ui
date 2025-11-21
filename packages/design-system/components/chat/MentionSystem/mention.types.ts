/**
 * Types for the @ mentions system
 */

export type MentionType = 'file' | 'document' | 'model' | 'agent'

export interface MentionItem {
  id: string
  type: MentionType
  label: string
  description?: string
  metadata?: Record<string, any>
}

export interface FileMention extends MentionItem {
  type: 'file'
  path: string
  extension?: string
}

export interface DocumentMention extends MentionItem {
  type: 'document'
  doc_id: string
  title: string
  topics?: string[]
  tags?: string[]
}

export interface ModelMention extends MentionItem {
  type: 'model'
  model_id: string
  provider: string
}

export interface AgentMention extends MentionItem {
  type: 'agent'
  agent_type: string
}

export type AnyMention = FileMention | DocumentMention | ModelMention | AgentMention

export interface MentionSearchResult {
  items: AnyMention[]
  total: number
  query: string
}

export interface MentionContext {
  files?: FileMention[]
  documents?: DocumentMention[]
  models?: ModelMention[]
  agents?: AgentMention[]
}

/**
 * Configuration for mention search
 */
export interface MentionConfig {
  enabled?: boolean
  types?: MentionType[]
  onSearch?: (query: string, types?: MentionType[]) => Promise<MentionSearchResult>
  placeholder?: string
}


