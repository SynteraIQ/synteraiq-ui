// Upload history types for AOP
export interface AopUploadHistory {
  id: string;
  fileName: string;
  fiscalYear: string;
  uploadDate: string;
  uploadedBy: string;
  size: string;
  status: 'active' | 'archived' | 'processing' | 'failed';
  version: number;
  versionNote?: string;
  projectCount: number;
  projectsCreated: number;
  projectsUpdated: number;
  projectsSkipped: number;
  totalRows: number;
  totalBudget: string;
  departments?: string[];
  errors?: string[];
  processingTime?: number;
  uploadedAt: string;
}