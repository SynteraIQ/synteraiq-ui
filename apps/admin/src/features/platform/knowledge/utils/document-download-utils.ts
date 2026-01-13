import { authStorage } from '@/src/features/platform/auth/utils/auth-storage';
import { env } from "@/src/features/platform/common/config/env";

/**
 * Downloads a knowledge document as a PDF file
 * @param documentId - The ID of the document to download
 * @param documentTitle - Optional title for the downloaded file
 * @returns Promise that resolves when download completes or rejects on error
 */
export const downloadKnowledgeDocument = async (
  documentId: string,
  documentTitle?: string
): Promise<void> => {
  const baseUrl = env.API_URL || "http://localhost:8000/api/v1";
  const downloadUrl = `${baseUrl}/knowledge/documents/${documentId}/file?format=pdf`;

  // Get auth token
  const token = authStorage.getAccessToken();

  if (!token) {
    throw new Error('No authentication token available. Please sign in to download documents.');
  }

  const response = await fetch(downloadUrl, {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });

  if (!response.ok) {
    throw new Error(`Failed to download document: ${response.statusText}`);
  }

  const blob = await response.blob();
  const url = URL.createObjectURL(blob);

  // Create a temporary link and trigger download
  const a = document.createElement('a');
  a.href = url;
  a.download = documentTitle || `document-${documentId}`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);

  // Clean up the blob URL
  URL.revokeObjectURL(url);
};

/**
 * Downloads multiple knowledge documents (future enhancement)
 * @param documents - Array of document objects with id and title
 * @returns Promise that resolves when all downloads complete
 */
export const downloadMultipleDocuments = async (
  documents: Array<{ id: string; title?: string }>
): Promise<void> => {
  // Download documents sequentially to avoid overwhelming the browser
  for (const doc of documents) {
    await downloadKnowledgeDocument(doc.id, doc.title);
    // Small delay between downloads
    await new Promise(resolve => setTimeout(resolve, 500));
  }
};