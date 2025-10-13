// Document Upload Types
export interface DocumentUploadRequest {
  title?: string; // Optional - will default to filename if not provided
  tags?: string[];
  attributes?: Record<string, any>;
  file: File;
}

export interface DocumentUploadResponse {
  success: boolean;
  data: {
    doc_id: string;
    filename: string;
    file_url: string;
    file_size: number;
    status: 'uploaded' | 'processing' | 'failed';
  };
  message: string;
  timestamp: string;
}

export interface DocumentUploadError {
  success: false;
  error?: string;
  message?: string;
  detail?: string;
}

// Document Ingestion Types
export interface DocumentIngestRequest {
  force_reprocess?: boolean; // Optional, default: false
}

export interface DocumentIngestResponse {
  doc_id: string;
  status: 'parsed' | 'published' | 'failed';
  workflow_id?: string; // Optional - Temporal workflow ID for tracking progress
  message: string;
}

// Document Delete Types
export interface DocumentDeleteResponse {
  success: boolean;
  doc_id: string;
  message: string;
  chunks_deleted?: number;
}

// Document Status Types - matching backend metadata
export type DocumentStatus = 'draft' | 'uploading' | 'parsing' | 'chunking' | 'embedding' | 'indexing' | 'finished' | 'ready' | 'published' | 'approved' | 'archived' | 'failed' | 'error' | 'parsed' | 'processing';

export interface DocumentStatusResponse {
  doc_id: string;
  status: DocumentStatus;
  progress_percentage?: number; // 0-100
  current_step?: string; // Human-readable description of current processing step
  error_message?: string | null; // Error message if processing failed
  chunks_count?: number; // Number of chunks created
  created_at: string; // ISO datetime string
  updated_at: string; // ISO datetime string
}

// Document Types
export type DocumentType = 'document' | 'faq' | 'procedure' | 'asset' | 'workflow' | 'image' | 'video' | 'policy';

// Document List Types
export interface KnowledgeDocument {
  id: string;
  title: string;
  status: DocumentStatus;
  type: DocumentType;
  summary: string;
  tags: string[];
  department_id?: string | null;
  department_name?: string;
  attributes: Record<string, any>;
  source?: string;
  category?: string;
  file_type?: string;
  file_size?: number;
  page_count?: number;
  created_at: string;
  updated_at: string;
  ingested_at?: string;
}

export interface DocumentListRequest {
  page?: number;
  page_size?: number;
  status_filter?: DocumentStatus;
  type_filter?: DocumentType;
  search_query?: string;
  topics?: string[];
  tags?: string[];
  department_ids?: string[];
}

export interface DocumentListResponse {
  documents: KnowledgeDocument[];
  total_count: number;
  page: number;
  page_size: number;
  total_pages: number;
  has_next: boolean;
}

// Topics API Types
export interface TopicWithDocuments {
  topic: string;
  document_ids: string[];
}

export interface TopicsResponse {
  topics: TopicWithDocuments[];
  total_documents: number;
  filtered_documents: number;
  message: string;
}

export interface DocumentTopicsResponse {
  doc_id: string;
  topics: string[];
  message: string;
}

// Tags API Types
export interface TagsResponse {
  tags: string[];
  total_documents: number;
  filtered_documents: number;
  message: string;
}

export interface UpdateDocumentTagsRequest {
  tags: string[];
}

export interface UpdateDocumentTagsResponse {
  success: boolean;
  doc_id: string;
  tags: string[];
  message: string;
}

// FAQ Types
export interface FAQListRequest {
  filter_tags?: string[];
  filter_topics?: string[];
}

export interface FAQListResponse {
  faqs: string[];
  message: string;
}

// Topic Sidebar Types
export interface TopicItemWithDocuments {
  id: string;
  label: string;
  checked: boolean;
  document_ids: string[];
}

export interface TopicItem {
  id: string;
  label: string;
  checked: boolean;
}

// Chat Session Types
export interface ChatMessage {
  id: string;
  chat_session_id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  citation_metadata?: {
    citations?: Array<{
      chunk_id: string;
      text_snippet: string;
      page?: number;
      section?: string;
      knowledge_item_id: string;
      similarity_score: number;
      source_number: number;
    }>;
  };
  created_at: string;
}

export interface ChatSession {
  id: string;
  user_id: string;
  workspace_id: string;
  title?: string;
  context_metadata?: Record<string, any>;
  created_at: string;
  updated_at: string;
  messages?: ChatMessage[];
}

// Chat Session Request/Response Types
export interface CreateChatSessionRequest {
  workspace_id: string;
  title?: string;
  context_metadata?: Record<string, any>;
}

export interface CreateChatSessionResponse {
  session: ChatSession;
}

export interface ListChatSessionsRequest {
  workspace_id: string;
  limit?: number;
  offset?: number;
}

export interface ListChatSessionsResponse {
  sessions: ChatSession[];
  total: number;
}

export interface GetChatSessionResponse {
  session: ChatSession;
}

export interface UpdateChatSessionTitleRequest {
  title: string;
}

export interface UpdateChatSessionTitleResponse {
  session: ChatSession;
}

export interface DeleteChatSessionResponse {
  success: boolean;
  message: string;
}