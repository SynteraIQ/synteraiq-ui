// Upload history types for AOP
export interface AopUploadHistory {
  id: string;
  idempotency_key?: string | null; // New field from backend
  client_version?: string | null; // New field from backend
  fileName: string;
  fiscalYear: string;
  uploadDate: string;
  uploadedBy: string;
  size: string;
  status: 'active' | 'archived' | 'processing' | 'failed' | 'partial_success';
  uploadStatus?: 'success' | 'partial_success' | 'failed'; // New detailed status
  version: number;
  versionNote?: string;
  projectCount: number;
  projectsCreated: number;
  projectsUpdated: number;
  projectsSkipped: number;
  projectsFailed?: number; // New field for failed projects
  totalRows: number;
  totalSuccessful?: number; // New field for total successful (created + updated)
  totalFailed?: number; // New field for total failed rows
  successRate?: number; // New field for success percentage
  totalBudget: string;
  departments?: string[];
  errors?: string[];
  errorCount?: number; // Total errors (may be > errors.length if truncated)
  processingTime?: number;
  uploadedAt: string;
}