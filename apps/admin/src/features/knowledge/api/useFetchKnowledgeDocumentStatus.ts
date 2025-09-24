import { useQuery } from '@tanstack/react-query';
import { DocumentStatusResponse, DocumentStatus } from '../model/types';
import { fetchKnowledgeDocumentStatus } from './knowledge-api';
import { env } from '@/config/env';

/**
 * Hook for fetching document processing status from the knowledge base
 * Used to monitor document ingestion progress with polling support
 */
export const useFetchKnowledgeDocumentStatus = (
  docId: string | null,
  options?: {
    enabled?: boolean;
    refetchInterval?: number | false;
  }
) => {
  return useQuery<DocumentStatusResponse, Error>({
    queryKey: ['knowledge', 'document', docId, 'status'],
    queryFn: async () => {
      if (!docId) {
        throw new Error('Document ID is required');
      }

      let shouldMock = false // Fixed: Use real API instead of mock
      console.log('🔍 DEBUG: shouldMock =', shouldMock, 'env.MOCK_API_RESPONSE =', env.MOCK_API_RESPONSE);
      if (shouldMock || env.MOCK_API_RESPONSE) {
        // Mock response - simulate processing stages
        await new Promise(resolve => setTimeout(resolve, 500));

        // Generate mock status based on time
        const mockStatuses: Array<{
          status: DocumentStatus;
          progress: number;
          step: string;
        }> = [
          { status: 'draft', progress: 0, step: 'Document uploaded, waiting to process' },
          { status: 'parsing', progress: 20, step: 'Extracting text from document' },
          { status: 'chunking', progress: 45, step: 'Splitting document into semantic chunks' },
          { status: 'embedding', progress: 75, step: 'Generating vector embeddings' },
          { status: 'indexing', progress: 90, step: 'Adding to search index' },
          { status: 'ready', progress: 100, step: 'Document processing complete' }
        ];

        // Simulate progression through statuses
        const now = Date.now();
        const createdAt = new Date(now - 30000).toISOString(); // 30 seconds ago
        const stageIndex = Math.min(
          Math.floor((now % 60000) / 10000), // Progress every 10 seconds
          mockStatuses.length - 1
        );
        const currentStage = mockStatuses[stageIndex];

        const mockResponse: DocumentStatusResponse = {
          doc_id: docId,
          status: currentStage.status,
          progress_percentage: currentStage.progress,
          current_step: currentStage.step,
          error_message: null,
          chunks_count: currentStage.status === 'ready' ? 42 : undefined,
          created_at: createdAt,
          updated_at: new Date().toISOString()
        };

        // Simulate an error sometimes for testing
        if (Math.random() < 0.1 && currentStage.status === 'parsing') {
          mockResponse.status = 'error';
          mockResponse.progress_percentage = 30;
          mockResponse.current_step = 'Failed during text extraction';
          mockResponse.error_message = 'Unable to parse PDF: Document appears to be corrupted (mock)';
          mockResponse.chunks_count = 0;
        }

        return mockResponse;
      }

      const result = await fetchKnowledgeDocumentStatus(docId);
      return result;
    },
    enabled: !!docId && (options?.enabled ?? true),
    // Default polling interval: 2 seconds for processing states
    refetchInterval: (query) => {
      // Use custom interval if provided
      if (options?.refetchInterval !== undefined) {
        return options.refetchInterval;
      }
      
      // Auto-poll during processing states
      if (query.state.data && ['parsing', 'chunking', 'embedding', 'indexing'].includes(query.state.data.status)) {
        return 2000; // Poll every 2 seconds
      }
      
      // Stop polling when ready or error
      return false;
    },
    staleTime: 1000, // Consider data stale after 1 second for status checks
  });
};