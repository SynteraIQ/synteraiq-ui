import { fetchClient } from "@/src/utils/api-client";
import { ApiUtils } from "@/src/utils/api-utils";
import { getErrorMessage, removeUndefined } from "@synteraiq/design-system";
import { mockAGLTopics } from "./mock";
import {
    DocumentUploadRequest,
    DocumentUploadResponse,
    DocumentIngestRequest,
    DocumentIngestResponse,
    DocumentStatusResponse,
    DocumentListRequest,
    DocumentListResponse,
    DocumentDeleteResponse,
    DocumentStatus,
    TopicsResponse,
    TagsResponse,
    UpdateDocumentTagsRequest,
    UpdateDocumentTagsResponse,
    FAQListRequest,
    FAQListResponse
} from "../model/types";

// Status message mapping
export const statusMessages: Record<string, string> = {
    draft: 'Document uploaded, waiting to process',
    uploading: 'Uploading file to S3...',
    parsing: 'Extracting text from document...',
    chunking: 'Splitting text into semantic chunks...',
    embedding: 'Generating vector embeddings...',
    indexing: 'Adding to search index...',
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
        attributes: Object.keys(attributes).length > 0 ? {
            ...attributes,
            filename: file.name,  // Store original filename with extension
            file_type: file.type || "application/octet-stream",
            content_type: file.type || "application/octet-stream",
            uploaded_via: "web"
        } : {
            department: "general",
            category: "document",
            uploaded_via: "web",
            filename: file.name,  // Store original filename with extension
            file_type: file.type || "application/octet-stream",
            content_type: file.type || "application/octet-stream"
        }
    };

    formData.append('data', JSON.stringify(data));

    // Add the file
    formData.append('file', file);

    const response = await fetchClient('/knowledge/documents/upload-init', {
        method: 'POST',
        body: formData,
        // Don't set Content-Type header - browser will set it with boundary for multipart/form-data
        headers: undefined,
        // Increase timeout to 30 minutes for large file processing
        timeout: 1800000  // 30 minutes (1800 seconds)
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
        timeout: 1800000 // 30 minutes for large file processing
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
        message: statusData.message || statusMessages[statusData.status] || '',  // Add message field for compatibility
        error_message: statusData.error_message || null,
        chunks_count: statusData.chunks_count,
        created_at: statusData.created_at,
        updated_at: statusData.updated_at
    };
}

/**
 * Fetches paginated list of documents from the knowledge base
 * @param params - Request body parameters for filtering and pagination
 * @returns Document list response with pagination metadata
 */
export const fetchKnowledgeDocuments = async (
    params: DocumentListRequest = {}
): Promise<DocumentListResponse> => {
    const url = `/knowledge/documents/list`;

    // Prepare request body with defaults
    const requestBody = {
        page: params.page || 1,
        page_size: params.page_size || 20,
        status_filter: params.status_filter,
        type_filter: params.type_filter,
        search_query: params.search_query,
        topics: params.topics,
        tags: params.tags
    };

    // Remove undefined values from request body using design-system utility
    const cleanedBody = removeUndefined(requestBody);

    console.log('Fetching documents from URL:', url);
    console.log('With body:', cleanedBody);

    const response = await fetchClient(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(cleanedBody)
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
        throw new Error(getErrorMessage(responseData, 'Failed to delete document'));
    }

    return responseData;
}

/**
 * Fetches all unique topics from the knowledge documents
 * Includes mock AGL topics along with API response topics
 * @returns Topics response with all unique topics and document counts
 */
export const fetchKnowledgeTopics = async (): Promise<TopicsResponse> => {
    const response = await fetchClient('/knowledge/documents/topics/all', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({}) // it breaks without this
    });

    const responseData = await response.json();

    if (!response.ok) {
        throw new Error(getErrorMessage(responseData, 'Failed to fetch topics'));
    }

    return responseData;
}

/**
 * Fetches all unique tags from the knowledge documents
 * @returns Tags response with all unique tags and document counts
 */
export const fetchDocumentTags = async (): Promise<TagsResponse> => {
    const response = await fetchClient('/knowledge/documents/tags/all', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({}) // API might require empty body
    });

    const responseData = await response.json();

    if (!response.ok) {
        throw new Error(getErrorMessage(responseData, 'Failed to fetch tags'));
    }

    return {
        tags: responseData.tags || [],
        total_documents: responseData.total_documents || 0,
        filtered_documents: responseData.filtered_documents || 0,
        message: responseData.message || `Found ${responseData.tags?.length || 0} unique tags`
    };
}

/**
 * Updates the tags of a specific document
 * @param docId - The document ID to update tags for
 * @param request - The update request with new tags
 * @returns Update response with success status and updated tags
 */
export const updateDocumentTags = async (
    docId: string,
    request: UpdateDocumentTagsRequest
): Promise<UpdateDocumentTagsResponse> => {
    const response = await fetchClient(`/knowledge/documents/${docId}/tags`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(request)
    });

    const responseData = await response.json();

    if (!response.ok) {
        throw new Error(getErrorMessage(responseData, 'Failed to update document tags'));
    }

    return {
        success: responseData.success || true,
        doc_id: docId,
        tags: responseData.tags || request.tags,
        message: responseData.message || 'Tags updated successfully'
    };
}

/**
 * Fetches topics specific to a single document
 * @param docId - The document ID to fetch topics for
 * @returns Topics response with document-specific topics
 */
export const fetchDocumentTopics = async (docId: string): Promise<TopicsResponse> => {
    const response = await fetchClient(`/knowledge/documents/${docId}/topics`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
        }
    });

    const responseData = await response.json();

    if (!response.ok) {
        throw new Error(getErrorMessage(responseData, 'Failed to fetch document topics'));
    }

    return {
        topics: responseData.topics || [],
        total_documents: responseData.total_documents || 1,
        filtered_documents: responseData.filtered_documents || 1,
        message: responseData.message || `Found ${responseData.topics?.length || 0} topics for document`
    };
}

/**
 * Fetches all FAQs from the knowledge base with optional filtering
 * @param params - Optional filter parameters for tags and topics
 * @returns FAQ list response with array of FAQ strings
 */
export const fetchAllFAQs = async (params?: FAQListRequest): Promise<FAQListResponse> => {
    const requestBody = {
        filter_tags: params?.filter_tags || [],
        filter_topics: params?.filter_topics || []
    };

    const response = await fetchClient('/knowledge/documents/faqs/all', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
    });

    const responseData = await response.json();

    if (!response.ok) {
        throw new Error(responseData?.detail || responseData?.message || 'Failed to fetch FAQs');
    }

    return responseData;
}

/**
 * Fetches FAQs related to a specific document
 * @param docId - The document ID to find related FAQs for
 * @returns FAQs response with array of FAQ strings
 */
export const fetchDocumentFAQs = async (docId: string): Promise<{ doc_id: string; faqs: string[]; message: string }> => {
    const response = await fetchClient(`/knowledge/documents/${docId}/faqs`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
        }
    });

    const responseData = await response.json();

    if (!response.ok) {
        throw new Error(getErrorMessage(responseData, 'Failed to fetch document FAQs'));
    }

    return responseData;
}

/**
 * Updates topics for a specific document
 * @param docId - The document ID to update topics for
 * @param topics - Array of topic strings to assign to the document
 * @returns Topics update response
 */
export const updateDocumentTopics = async (
    docId: string,
    topics: string[]
): Promise<{ success: boolean; doc_id: string; topics: string[]; message: string }> => {
    const response = await fetchClient(`/knowledge/documents/${docId}/topics`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ topics })
    });

    const responseData = await response.json();

    if (!response.ok) {
        throw new Error(getErrorMessage(responseData, 'Failed to update document topics'));
    }

    return {
        success: responseData.success || true,
        doc_id: docId,
        topics: responseData.topics || topics,
        message: responseData.message || 'Topics updated successfully'
    };
}

/**
 * Updates FAQs for a specific document
 * @param docId - The document ID to update FAQs for
 * @param faqs - Array of FAQ strings to assign to the document
 * @returns FAQs update response
 */
export const updateDocumentFAQs = async (
    docId: string,
    faqs: string[]
): Promise<{ success: boolean; doc_id: string; faqs: string[]; message: string }> => {
    const response = await fetchClient(`/knowledge/documents/${docId}/faqs`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ faqs })
    });

    const responseData = await response.json();

    if (!response.ok) {
        throw new Error(getErrorMessage(responseData, 'Failed to update document FAQs'));
    }

    return {
        success: responseData.success || true,
        doc_id: docId,
        faqs: responseData.faqs || faqs,
        message: responseData.message || 'FAQs updated successfully'
    };
}