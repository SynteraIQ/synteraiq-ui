import { fetchClient } from "@/src/utils/api-client";
import { ApiUtils } from "@/src/utils/api-utils";
import {
    DocumentUploadRequest,
    DocumentUploadResponse,
    DocumentIngestRequest,
    DocumentIngestResponse,
    DocumentStatusResponse,
    DocumentListRequest,
    DocumentListResponse,
    DocumentDeleteResponse,
    DocumentStatus
} from "../model/types";

// Status message mapping
export const statusMessages: Record<string, string> = {
  draft: 'Document uploaded, waiting to process',
  uploading: 'Uploading file to storage',
  parsing: 'Extracting text from document',
  chunking: 'Creating semantic chunks',
  embedding: 'Generating vector embeddings',
  indexing: 'Adding to search index',
  finished: 'Document processing complete',
  ready: 'Document ready',
  published: 'Document published and available',
  approved: 'Document approved',
  archived: 'Document archived',
  failed: 'Document processing failed',
  error: 'Error processing document'
};

/**
 * Uploads a document with metadata to the knowledge base
 * @param params - Document upload parameters including file, title, tags, and attributes
 * @returns Document upload response with doc_id and file details
 */
export const mutateKnowledgeDocumentUpload = async ({
    title,
    tags = [],
    attributes = {},
    file
}: DocumentUploadRequest): Promise<DocumentUploadResponse> => {
    // Create FormData for multipart upload
    const formData = new FormData();

    // Prepare data with defaults
    const data = {
        // Use filename (without extension) as default title if not provided
        title: title || file.name.replace(/\.[^/.]+$/, "").replace(/_/g, " "),
        tags: tags.length > 0 ? tags : ["general", "document"],
        attributes: Object.keys(attributes).length > 0 ? attributes : {
            department: "general",
            category: "document",
            uploaded_via: "web",
            file_type: file.type || "application/octet-stream"
        }
    };

    formData.append('data', JSON.stringify(data));

    // Add the file
    formData.append('file', file);

    const response = await fetchClient('/knowledge/documents/upload-ingest', {
        method: 'POST',
        body: formData,
        // Don't set Content-Type header - browser will set it with boundary for multipart/form-data
        headers: undefined,
        // Increase timeout to 5 minutes for large file uploads
        timeout: 300000
    });

    const responseData = await response.json();

    if (!response.ok) {
        throw new Error(responseData?.detail || responseData?.message || 'Document upload failed');
    }

    return responseData;
}

/**
 * Triggers the IngestIQ workflow to process an uploaded document
 * @param docId - The document ID obtained from the upload-init response
 * @param params - Optional ingestion parameters
 * @returns Document ingestion response with status and workflow ID
 */
export const mutateKnowledgeDocumentIngest = async (
    docId: string,
    params: DocumentIngestRequest = {}
): Promise<DocumentIngestResponse> => {
    const response = await fetchClient(`/knowledge/documents/${docId}/ingest`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            force_reprocess: params.force_reprocess || false
        }),
        timeout: 300000 // 5 minutes
    });

    const responseData = await response.json();

    if (!response.ok) {
        throw new Error(responseData?.detail || responseData?.message || 'Document ingestion failed');
    }

    return responseData;
}

/**
 * Fetches the current processing status of a document
 * @param docId - The document ID to check status for
 * @returns Document status response with progress and processing details
 */
export const fetchKnowledgeDocumentStatus = async (
    docId: string
): Promise<DocumentStatusResponse> => {
    const response = await fetchClient(`/knowledge/documents/${docId}/status`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
        }
    });

    const responseData = await response.json();

    if (!response.ok) {
        throw new Error(responseData?.detail || responseData?.message || 'Failed to fetch document status');
    }

    // Extract data from the response wrapper
    const statusData = responseData.data || responseData;

    // Map the response to match our expected DocumentStatusResponse type
    return {
        doc_id: statusData.doc_id,
        status: statusData.status,
        progress_percentage: statusData.progress || 0,
        current_step: statusData.message || statusMessages[statusData.status] || '',
        error_message: statusData.error_message || null,
        chunks_count: statusData.chunks_count,
        created_at: statusData.created_at,
        updated_at: statusData.updated_at
    };
}

/**
 * Fetches paginated list of documents from the knowledge base
 * @param params - Query parameters for filtering and pagination
 * @returns Document list response with pagination metadata
 */
export const fetchKnowledgeDocuments = async (
    params: DocumentListRequest = {}
): Promise<DocumentListResponse> => {
    const queryString = ApiUtils.buildQueryString(params);
    const url = `/knowledge/documents/${queryString}`;  // Added trailing slash to prevent redirect

    console.log('Fetching documents from URL:', url);
    console.log('With params:', params);

    const response = await fetchClient(url, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
        }
    });

    const responseData = await response.json();

    if (!response.ok) {
        throw new Error(responseData?.detail || responseData?.message || 'Failed to fetch documents');
    }

    return responseData;
}

/**
 * Deletes a document from the knowledge base
 * @param docId - The document ID to delete
 * @returns Document delete response with deletion details
 */
export const deleteKnowledgeDocument = async (
    docId: string
): Promise<DocumentDeleteResponse> => {
    const response = await fetchClient(`/knowledge/documents/${docId}`, {
        method: 'DELETE',
        headers: {
            'Content-Type': 'application/json',
        }
    });

    const responseData = await response.json();

    if (!response.ok) {
        throw new Error(responseData?.detail || responseData?.message || 'Failed to delete document');
    }

    return responseData;
}