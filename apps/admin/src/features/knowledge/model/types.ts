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
  status: 'processing' | 'ready' | 'error';
  workflow_id?: string; // Optional - Temporal workflow ID for tracking progress
  message: string;
}