import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
import type { KnowledgeDocument } from '../model/types';

export interface DocumentDetails extends KnowledgeDocument {
    file_size?: string;
    page_count?: number;
    file_url?: string;
    thumbnail_url?: string | null;
    metadata?: {
        author?: string;
        department?: string;
        version?: string;
    };
}

export function useFetchKnowledgeDocument(documentId: string) {
    console.log('useFetchKnowledgeDocument called with documentId:', documentId);
    console.log('Hook enabled:', !!documentId);
    
    return useQuery<DocumentDetails, Error>({
        queryKey: ['knowledge', 'document', documentId],
        queryFn: async () => {
            console.log('useFetchKnowledgeDocument queryFn executing for documentId:', documentId);
            
            // Use fetchClient which handles authentication automatically
            const response = await fetchClient(`/knowledge/documents/${documentId}`);
            
            if (!response.ok) {
                console.error(`Failed to fetch document: ${response.status}`);
                if (response.status === 403) {
                    throw new Error('You do not have permission to view this document');
                } else if (response.status === 401) {
                    throw new Error('Please sign in to view this document');
                } else if (response.status === 404) {
                    throw new Error('Document not found');
                }
                throw new Error(`Failed to fetch document: ${response.status}`);
            }
            
            const data = await response.json();
            console.log('Document details received:', data);
            
            // Map the response to our DocumentDetails interface
            const documentDetails: DocumentDetails = {
                id: data.id || data.doc_id || documentId,
                title: data.title || data.filename || `Document ${documentId}`,
                summary: data.summary || data.description || '',
                type: data.type || 'document',
                status: data.status || 'ready',
                tags: data.tags || [],
                attributes: data.attributes || {},
                created_at: data.created_at || new Date().toISOString(),
                updated_at: data.updated_at || new Date().toISOString(),
                file_size: data.file_size,
                page_count: data.page_count,
                file_url: data.file_url,
                thumbnail_url: data.thumbnail_url,
                metadata: data.metadata
            };
            
            return documentDetails;
        },
        enabled: !!documentId,
        staleTime: 5 * 60 * 1000, // 5 minutes
    });
}