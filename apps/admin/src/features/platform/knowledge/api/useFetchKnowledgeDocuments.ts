import { useQuery } from '@tanstack/react-query';
import { DocumentListRequest, DocumentListResponse } from '../model/types';
import { fetchKnowledgeDocuments } from './knowledge-api';
import { env } from '@/src/features/platform/common/config/env';

/**
 * Hook for fetching paginated list of documents from the knowledge base
 * Supports filtering by status, type, and search query
 */
export const useFetchKnowledgeDocuments = (
  params: DocumentListRequest = {},
  options?: {
    enabled?: boolean;
    refetchInterval?: number | false;
    staleTime?: number;
  }
) => {
  return useQuery<DocumentListResponse, Error>({
    queryKey: ['knowledge', 'documents', params],
    queryFn: async () => {
      // ==================== START MOCK SECTION ====================
      // TODO: Remove this entire mock section once API is ready
      let shouldReturnMock = false; // Use real API
      if (shouldReturnMock || env.MOCK_API_RESPONSE) {
        // Mock response - simulate API delay
        await new Promise(resolve => setTimeout(resolve, 1000));

        // Generate mock documents based on params
        const page = params.page || 1;
        const pageSize = params.page_size || 20;
        const totalCount = 127; // Total mock documents
        const totalPages = Math.ceil(totalCount / pageSize);
        
        // Mock document data
        const allMockDocuments = [
          {
            id: '550e8400-e29b-41d4-a716-446655440000',
            title: 'Q4 2023 Financial Report',
            status: 'ready' as const,
            type: 'document' as const,
            summary: 'Quarterly financial performance and analysis for Q4 2023',
            tags: ['finance', 'quarterly', '2023'],
            attributes: {
              department: 'Finance',
              confidentiality: 'internal',
              file_size: 2457600,
              page_count: 48
            },
            created_at: '2024-01-10T09:15:30Z',
            updated_at: '2024-01-10T09:18:45Z'
          },
          {
            id: '660f9200-f38c-52e5-b827-557766550011',
            title: 'Employee Onboarding SOP',
            status: 'ready' as const,
            type: 'procedure' as const,
            summary: 'Standard operating procedure for new employee onboarding process',
            tags: ['hr', 'onboarding', 'sop'],
            attributes: {
              department: 'Human Resources',
              version: '2.1',
              effective_date: '2024-01-01'
            },
            created_at: '2024-01-08T14:22:10Z',
            updated_at: '2024-01-08T14:25:30Z'
          },
          {
            id: '770a8300-a49d-63f6-c938-668877660022',
            title: 'Product Roadmap 2024',
            status: 'processing' as const,
            type: 'document' as const,
            summary: '',
            tags: ['product', 'roadmap', '2024'],
            attributes: {
              department: 'Product',
              quarter: 'Q1-Q4 2024'
            },
            created_at: '2024-01-15T11:45:00Z',
            updated_at: '2024-01-15T11:45:15Z'
          },
          {
            id: '880b9400-b5ac-74g7-d049-779988770033',
            title: 'IT Security Policy',
            status: 'ready' as const,
            type: 'policy' as const,
            summary: 'Comprehensive IT security guidelines and compliance requirements',
            tags: ['security', 'compliance', 'it'],
            attributes: {
              department: 'IT',
              compliance: 'ISO 27001',
              last_review: '2023-12-15'
            },
            created_at: '2023-12-20T10:30:00Z',
            updated_at: '2024-01-05T14:20:15Z'
          },
          {
            id: '990c0500-c6bd-85h8-e150-880099880044',
            title: 'Customer Support FAQ',
            status: 'ready' as const,
            type: 'faq' as const,
            summary: 'Frequently asked questions for customer support team',
            tags: ['support', 'faq', 'customer-service'],
            attributes: {
              department: 'Customer Support',
              questions_count: 145,
              last_updated_by: 'Support Team Lead'
            },
            created_at: '2024-01-02T08:00:00Z',
            updated_at: '2024-01-14T16:45:30Z'
          },
          {
            id: 'aa0d1600-d7ce-96i9-f261-991100990055',
            title: 'Marketing Campaign Assets',
            status: 'draft' as const,
            type: 'asset' as const,
            summary: 'Visual assets and templates for Q1 2024 marketing campaigns',
            tags: ['marketing', 'assets', 'q1-2024'],
            attributes: {
              department: 'Marketing',
              asset_count: 32,
              campaign: 'Spring Launch 2024'
            },
            created_at: '2024-01-16T09:00:00Z',
            updated_at: '2024-01-16T09:00:00Z'
          },
          {
            id: 'bb1e2700-e8df-a7ja-0372-aa2211aa0066',
            title: 'Sales Workflow Documentation',
            status: 'ready' as const,
            type: 'workflow' as const,
            summary: 'End-to-end sales process workflow and automation guidelines',
            tags: ['sales', 'workflow', 'automation'],
            attributes: {
              department: 'Sales',
              steps_count: 12,
              tools: ['CRM', 'Email Automation', 'Analytics']
            },
            created_at: '2024-01-07T11:15:00Z',
            updated_at: '2024-01-12T13:30:45Z'
          },
          {
            id: 'cc2f3800-f9e0-b8kb-1483-bb3322bb0077',
            title: 'Training Video: Advanced Excel',
            status: 'error' as const,
            type: 'video' as const,
            summary: 'Failed to process video file',
            tags: ['training', 'excel', 'video'],
            attributes: {
              department: 'Training',
              duration: '45:30',
              error: 'Video codec not supported'
            },
            created_at: '2024-01-13T14:00:00Z',
            updated_at: '2024-01-13T14:05:00Z'
          }
        ];

        // Filter documents based on params
        let filteredDocuments = [...allMockDocuments];
        
        if (params.status_filter) {
          filteredDocuments = filteredDocuments.filter(doc => doc.status === params.status_filter);
        }
        
        if (params.type_filter) {
          filteredDocuments = filteredDocuments.filter(doc => doc.type === params.type_filter);
        }
        
        if (params.search_query) {
          const query = params.search_query.toLowerCase();
          filteredDocuments = filteredDocuments.filter(doc => 
            doc.title.toLowerCase().includes(query) || 
            doc.summary.toLowerCase().includes(query)
          );
        }

        // Paginate results
        const startIndex = (page - 1) * pageSize;
        const endIndex = startIndex + pageSize;
        const paginatedDocuments = filteredDocuments.slice(startIndex, endIndex);

        const mockResponse: DocumentListResponse = {
          documents: paginatedDocuments,
          total_count: filteredDocuments.length,
          page,
          page_size: pageSize,
          total_pages: Math.ceil(filteredDocuments.length / pageSize),
          has_next: page < Math.ceil(filteredDocuments.length / pageSize)
        };

        return mockResponse;
      }
      // ==================== END MOCK SECTION ====================

      // Real API call - this is what will remain after removing mock
      console.log('Fetching documents with params:', params);
      const response = await fetchKnowledgeDocuments(params);
      console.log('Documents response:', response);
      return response;
    },
    enabled: options?.enabled ?? true,
    refetchInterval: options?.refetchInterval ?? false,
    staleTime: options?.staleTime ?? 5 * 60 * 1000, // 5 minutes by default
  });
};