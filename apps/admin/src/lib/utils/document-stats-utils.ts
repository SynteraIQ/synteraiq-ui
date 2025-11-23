import { KnowledgeDocument } from '@/src/features/platform/knowledge/model/types';
import { isDocumentReady } from './document-status-utils';

export interface DocumentStats {
  total: number;
  ready: number;
  processing: number;
  failed: number;
  draft: number;
}

/**
 * Calculates document statistics from an array of documents
 * @param documents - Array of KnowledgeDocument objects
 * @returns DocumentStats object with counts by status category
 */
export function calculateDocumentStats(documents: KnowledgeDocument[]): DocumentStats {
  const stats: DocumentStats = {
    total: documents.length,
    ready: 0,
    processing: 0,
    failed: 0,
    draft: 0
  };

  documents.forEach(document => {
    if (isDocumentReady(document.status)) {
      stats.ready++;
    } else if (document.status === 'failed' || document.status === 'error') {
      stats.failed++;
    } else if (document.status === 'draft') {
      stats.draft++;
    } else {
      // All other statuses are considered processing states
      stats.processing++;
    }
  });

  return stats;
}

/**
 * Filters documents by ready status (published, approved, ready, finished)
 * @param documents - Array of KnowledgeDocument objects
 * @returns Array of ready documents
 */
export function getReadyDocuments(documents: KnowledgeDocument[]): KnowledgeDocument[] {
  return documents.filter(document => isDocumentReady(document.status));
}

/**
 * Filters documents by processing status
 * @param documents - Array of KnowledgeDocument objects
 * @returns Array of documents currently being processed
 */
export function getProcessingDocuments(documents: KnowledgeDocument[]): KnowledgeDocument[] {
  const processingStatuses = ['parsing', 'chunking', 'embedding', 'indexing', 'processing', 'uploading', 'parsed'];
  return documents.filter(document => processingStatuses.includes(document.status));
}

/**
 * Filters documents by failed status
 * @param documents - Array of KnowledgeDocument objects
 * @returns Array of failed documents
 */
export function getFailedDocuments(documents: KnowledgeDocument[]): KnowledgeDocument[] {
  return documents.filter(document => document.status === 'failed' || document.status === 'error');
}