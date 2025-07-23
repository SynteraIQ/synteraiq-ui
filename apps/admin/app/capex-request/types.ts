import { Attachment } from "@ui/form/Attachments";

// AOP Project interface for dropdown
interface AOPProject {
    id: string;
    project_name: string;
    department: string;
    budget_amount: number;
    project_type?: string;
    description?: string;
    fiscal_year?: number;
    priority?: string;
    is_active: boolean;
  }
  
  // Backend schema interface - matches exactly what the API expects
  interface CapExProposalCreate {
    project_name: string;
    department: string;
    amount: number;
    description?: string;
    aop_project_id?: string;
    project_type?: 'infrastructure' | 'software' | 'equipment' | 'building' | 'technology' | 'other';
    category?: 'budgeted' | 'unbudgeted';  // New field for budgeted/unbudgeted
    risk_level?: 'low' | 'medium' | 'high' | 'critical';
    timeline_months?: number;
    start_date?: string;
    end_date?: string;
    business_case?: string;
    expected_roi?: number;  // ROI percentage
    cost_details?: Record<string, any>;  // Detailed cost breakdown
    attachments?: Attachment[];  // File attachments
  }
  
  // Frontend display interface for existing proposals
  interface CapExRequest {
    id: string;
    title: string;
    description: string;
    department: string;
    requestor: string;
    amount: number;
    priority: 'low' | 'medium' | 'high' | 'critical';
    status: 'draft' | 'submitted' | 'under_review' | 'approved' | 'rejected' | 'in_progress';
    category: string;
    justification: string;
    expectedROI: number;
    timeline: string;
    attachments: string[];
    submittedDate: string;
    lastUpdated: string;
    approvers: string[];
    comments: Array<{
      id: string;
      user: string;
      comment: string;
      date: string;
    }>;
    workflow_id?: string;
    workflow_status?: string;
    approval_steps?: Array<{
      id: string;
      name: string;
      status: 'pending' | 'in_progress' | 'completed' | 'failed';
      approver?: string;
      completed_at?: string;
    }>;
  }

  export type { AOPProject, CapExProposalCreate, CapExRequest };