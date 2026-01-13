import { useQuery } from '@tanstack/react-query';
// import { fetchClient } from '@/src/features/platform/common/utils/api-client'; // Will use when backend is ready
import { env } from "@/src/features/platform/common/config/env";

export interface DocumentContent {
    document_id: string;
    file_url: string;  // Pre-signed URL from backend
    content_type: string;
    expires_at: string | null;
    page_count: number;
    file_size: string;
}

export function useFetchDocumentContent(documentId: string) {
    console.log('useFetchDocumentContent called with documentId:', documentId);
    console.log('Content hook enabled:', !!documentId);
    
    return useQuery<DocumentContent, Error>({
        queryKey: ['knowledge', 'document', 'content', documentId],
        queryFn: async () => {
            console.log('useFetchDocumentContent queryFn executing for documentId:', documentId);
            // Backend endpoint is now available - return direct file URL
            const baseUrl = env.API_URL || 'http://localhost:8000/api/v1';
            // baseUrl already includes /api/v1
            const fileUrl = `${baseUrl}/knowledge/documents/${documentId}/file?format=pdf`;
            
            console.log('Returning document file URL:', fileUrl);
            
            return {
                document_id: documentId,
                file_url: fileUrl,
                content_type: 'application/pdf',
                expires_at: null,
                page_count: 0,  // Will be determined by PDF viewer
                file_size: ''   // Not needed for display
            };
        },
        enabled: !!documentId,
        staleTime: 60 * 60 * 1000, // 1 hour - no need to refetch
    });
}