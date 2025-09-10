import { useQuery } from '@tanstack/react-query';
// import { fetchClient } from '@/src/utils/api-client'; // Will use when backend is ready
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
            // Fetch document details from backend
            const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
            // baseUrl already includes /api/v1
            const url = `${baseUrl}/knowledge/documents/public/${documentId}`;
            
            console.log('Fetching document details from:', url);
            
            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json'
                },
                mode: 'cors'
            });
            
            if (!response.ok) {
                console.error(`Failed to fetch document: ${response.status} from ${url}`);
                throw new Error(`Failed to fetch document: ${response.status}`);
            }
            
            const text = await response.text();
            console.log('Response received:', text);
            
            try {
                const data = JSON.parse(text);
                console.log('Document details parsed:', data);
                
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
            } catch (e) {
                console.error('Failed to parse response:', e);
                console.error('Response was:', text);
                throw new Error('Invalid response format from server');
            }
        },
        enabled: !!documentId,
        staleTime: 5 * 60 * 1000, // 5 minutes
    });
}