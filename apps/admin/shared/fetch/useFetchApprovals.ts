import { fetchClient } from '@/utils/api';
import { useQuery } from '@tanstack/react-query';
import { Approval } from '../../app/approvals/types';

export const approvals: Approval[] = [
  {
    id: "A-001",
    proposal_id: "P-1001",
    project_name: "Office Renovation",
    workflow_id: "WF-001",
    proposal_name: "HQ 3rd Floor Renovation",
    department: "Facilities",
    amount: 50000,
    requester_name: "Alice Johnson",
    requester_email: "alice.johnson@company.com",
    request_date: "2025-08-01T10:00:00Z",
    due_date: "2025-08-20T23:59:59Z",
    priority: "high",
    status: "pending_approval",
    description: "Renovation of HQ 3rd floor including meeting rooms and common areas.",
    approval_level: "Level 3",
    current_step: 2,
    total_steps: 3,
    approval_workflow: {
      workflow_id: "WF-001",
      total_steps: 3,
      current_step: 2,
      status: "in_progress",
      auto_approved: false,
      started_at: "2025-08-01T10:00:00Z",
      steps: [
        {
          step_number: 1,
          name: "Department Head Approval",
          approval_level: "Level 1",
          status: "completed",
          required_approvers: 1,
          approvers: [
            { id: "U-101", name: "Mark Spencer", role: "Department Head", email: "mark.spencer@company.com" }
          ],
          decisions: [
            {
              approver_id: "U-101",
              approver_name: "Mark Spencer",
              decision: "approved",
              decided_at: "2025-08-01T15:00:00Z",
              comments: "Looks good to me.",
              approved_amount: 50000
            }
          ],
          completed_at: "2025-08-01T15:00:00Z"
        },
        {
          step_number: 2,
          name: "Finance Approval",
          approval_level: "Level 2",
          status: "in_progress",
          required_approvers: 2,
          approvers: [
            { id: "U-102", name: "Jane Miller", role: "Finance Manager", email: "jane.miller@company.com" },
            { id: "U-103", name: "Tom Carter", role: "Finance Director", email: "tom.carter@company.com" }
          ],
          decisions: [
            {
              approver_id: "U-102",
              approver_name: "Jane Miller",
              decision: "approved",
              decided_at: "2025-08-02T09:30:00Z",
              comments: "Budget available.",
              approved_amount: 50000
            }
          ],
          started_at: "2025-08-02T08:00:00Z"
        },
        {
          step_number: 3,
          name: "CEO Approval",
          approval_level: "Level 3",
          status: "pending",
          required_approvers: 1,
          approvers: [
            { id: "U-104", name: "Robert Hughes", role: "CEO", email: "robert.hughes@company.com" }
          ],
          decisions: []
        }
      ]
    },
    created_at: "2025-08-01T10:00:00Z",
    updated_at: "2025-08-02T09:30:00Z"
  },
  {
    id: "A-002",
    proposal_id: "P-1002",
    project_name: "Marketing Campaign",
    workflow_id: "WF-002",
    proposal_name: "Q4 Social Media Blitz",
    department: "Marketing",
    amount: 20000,
    requester_name: "Carlos Silva",
    requester_email: "carlos.silva@company.com",
    request_date: "2025-07-28T14:00:00Z",
    due_date: "2025-08-15T23:59:59Z",
    priority: "medium",
    status: "approved",
    approval_level: "Level 2",
    current_step: 2,
    total_steps: 2,
    approval_workflow: {
      workflow_id: "WF-002",
      total_steps: 2,
      current_step: 2,
      status: "completed",
      auto_approved: false,
      started_at: "2025-07-28T14:00:00Z",
      completed_at: "2025-07-30T10:00:00Z",
      steps: [
        {
          step_number: 1,
          name: "Marketing Director Approval",
          approval_level: "Level 1",
          status: "completed",
          required_approvers: 1,
          approvers: [
            { id: "U-201", name: "Sofia Martins", role: "Marketing Director", email: "sofia.martins@company.com" }
          ],
          decisions: [
            {
              approver_id: "U-201",
              approver_name: "Sofia Martins",
              decision: "approved",
              decided_at: "2025-07-28T16:00:00Z",
              comments: "Great initiative.",
              approved_amount: 20000
            }
          ],
          completed_at: "2025-07-28T16:00:00Z"
        },
        {
          step_number: 2,
          name: "CFO Approval",
          approval_level: "Level 2",
          status: "completed",
          required_approvers: 1,
          approvers: [
            { id: "U-202", name: "Daniel Costa", role: "CFO", email: "daniel.costa@company.com" }
          ],
          decisions: [
            {
              approver_id: "U-202",
              approver_name: "Daniel Costa",
              decision: "approved",
              decided_at: "2025-07-30T10:00:00Z",
              comments: "Funds allocated.",
              approved_amount: 20000
            }
          ],
          completed_at: "2025-07-30T10:00:00Z"
        }
      ]
    },
    created_at: "2025-07-28T14:00:00Z",
    updated_at: "2025-07-30T10:00:00Z"
  },
  {
    id: "A-003",
    proposal_id: "P-1003",
    project_name: "IT Infrastructure Upgrade",
    workflow_id: "WF-003",
    proposal_name: "Data Center Expansion",
    department: "IT",
    amount: 150000,
    requester_name: "Emily Wong",
    requester_email: "emily.wong@company.com",
    request_date: "2025-08-05T09:00:00Z",
    due_date: "2025-09-01T23:59:59Z",
    priority: "high",
    status: "pending_approval",
    approval_level: "Level 4",
    current_step: 1,
    total_steps: 4,
    approval_workflow: {
      workflow_id: "WF-003",
      total_steps: 4,
      current_step: 1,
      status: "in_progress",
      auto_approved: false,
      started_at: "2025-08-05T09:00:00Z",
      steps: [
        {
          step_number: 1,
          name: "IT Manager Approval",
          approval_level: "Level 1",
          status: "in_progress",
          required_approvers: 1,
          approvers: [
            { id: "U-301", name: "David Lee", role: "IT Manager", email: "david.lee@company.com" }
          ],
          decisions: [],
          started_at: "2025-08-05T09:30:00Z"
        },
        {
          step_number: 2,
          name: "Procurement Approval",
          approval_level: "Level 2",
          status: "pending",
          required_approvers: 1,
          approvers: [
            { id: "U-302", name: "Laura Green", role: "Procurement Lead", email: "laura.green@company.com" }
          ],
          decisions: []
        },
        {
          step_number: 3,
          name: "Finance Approval",
          approval_level: "Level 3",
          status: "pending",
          required_approvers: 2,
          approvers: [
            { id: "U-303", name: "Martha Brown", role: "Finance Manager", email: "martha.brown@company.com" },
            { id: "U-304", name: "Ian Scott", role: "Finance Director", email: "ian.scott@company.com" }
          ],
          decisions: []
        },
        {
          step_number: 4,
          name: "Board Approval",
          approval_level: "Level 4",
          status: "pending",
          required_approvers: 3,
          approvers: [
            { id: "U-305", name: "John White", role: "Board Member", email: "john.white@company.com" },
            { id: "U-306", name: "Anna Black", role: "Board Member", email: "anna.black@company.com" },
            { id: "U-307", name: "Victor Grey", role: "Board Member", email: "victor.grey@company.com" }
          ],
          decisions: []
        }
      ]
    },
    created_at: "2025-08-05T09:00:00Z",
    updated_at: "2025-08-05T09:30:00Z"
  }
];

export const useFetchApprovals = () => {
  return useQuery<Approval[]>({
    queryKey: ['approvals'],
    queryFn: async () => {

      // mock data for development - commented out to use real API
      // return approvals;

      const response = await fetchClient(`/finance/approvals`);
      

      if (!response.ok) {
        throw new Error('Failed to fetch approvals');

      }

      const data = await response.json();
      return data || [];
    },
  });
};