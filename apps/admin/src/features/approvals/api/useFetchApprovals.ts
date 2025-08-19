import { fetchClient } from '@/src/utils/api-client';
import { useQuery } from '@tanstack/react-query';
import { Approval } from '../../../../app/approvals/types';

const mockApprovals: Approval[] = [
  {
    id: "approval-001",
    proposal_id: "prop-001",
    project_name: "Server Infrastructure Upgrade",
    workflow_id: "wf-001",
    proposal_name: "Q1 2024 Server Refresh",
    department: "IT Operations",
    amount: 125000,
    requester_name: "John Smith",
    requester_email: "john.smith@company.com",
    request_date: "2024-01-15T10:30:00Z",
    due_date: "2024-02-15T17:00:00Z",
    priority: "high",
    status: "pending_approval",
    description: "Upgrade critical server infrastructure to support increased workload and improve performance",
    attachments: [],
    comments: [],
    approval_level: "Level 2",
    current_step: 2,
    total_steps: 3,
    approvers: [],
    approval_workflow: {
      workflow_id: "wf-001",
      total_steps: 3,
      current_step: 2,
      status: "in_progress",
      auto_approved: false,
      started_at: "2024-01-15T10:30:00Z",
      expected_completion: "2024-02-15T17:00:00Z",
      steps: [
        {
          step_number: 1,
          name: "Department Head Approval",
          approval_level: "Level 1",
          status: "completed",
          required_approvers: 1,
          approvers: [
            {
              id: "user-001",
              name: "Sarah Johnson",
              role: "IT Director",
              email: "sarah.johnson@company.com"
            }
          ],
          decisions: [
            {
              approver_id: "user-001",
              approver_name: "Sarah Johnson",
              decision: "approved",
              decided_at: "2024-01-16T14:20:00Z",
              comments: "Infrastructure upgrade is critical for Q1 goals",
              approved_amount: 125000
            }
          ],
          timeout_hours: 48,
          started_at: "2024-01-15T10:30:00Z",
          completed_at: "2024-01-16T14:20:00Z"
        },
        {
          step_number: 2,
          name: "Finance Approval",
          approval_level: "Level 2",
          status: "in_progress",
          required_approvers: 1,
          approvers: [
            {
              id: "user-002",
              name: "Michael Chen",
              role: "Finance Manager",
              email: "michael.chen@company.com"
            }
          ],
          decisions: [],
          timeout_hours: 72,
          started_at: "2024-01-16T14:20:00Z",
          expires_at: "2024-01-19T14:20:00Z"
        },
        {
          step_number: 3,
          name: "Executive Approval",
          approval_level: "Level 3",
          status: "pending",
          required_approvers: 1,
          approvers: [
            {
              id: "user-003",
              name: "Lisa Rodriguez",
              role: "VP of Operations",
              email: "lisa.rodriguez@company.com"
            }
          ],
          decisions: [],
          timeout_hours: 120
        }
      ]
    },
    created_at: "2024-01-15T10:30:00Z",
    updated_at: "2024-01-16T14:20:00Z"
  },
  {
    id: "approval-002",
    proposal_id: "prop-002",
    project_name: "Marketing Campaign Software",
    workflow_id: "wf-002",
    proposal_name: "Digital Marketing Platform License",
    department: "Marketing",
    amount: 45000,
    requester_name: "Emily Davis",
    requester_email: "emily.davis@company.com",
    request_date: "2024-01-18T09:15:00Z",
    due_date: "2024-02-28T17:00:00Z",
    priority: "medium",
    status: "approved",
    description: "Annual license for comprehensive digital marketing automation platform",
    attachments: [],
    comments: [],
    approval_level: "Level 2",
    current_step: 2,
    total_steps: 2,
    approvers: [],
    approval_workflow: {
      workflow_id: "wf-002",
      total_steps: 2,
      current_step: 2,
      status: "completed",
      auto_approved: false,
      started_at: "2024-01-18T09:15:00Z",
      completed_at: "2024-01-20T16:45:00Z",
      steps: [
        {
          step_number: 1,
          name: "Department Head Approval",
          approval_level: "Level 1",
          status: "completed",
          required_approvers: 1,
          approvers: [
            {
              id: "user-004",
              name: "Robert Wilson",
              role: "Marketing Director",
              email: "robert.wilson@company.com"
            }
          ],
          decisions: [
            {
              approver_id: "user-004",
              approver_name: "Robert Wilson",
              decision: "approved",
              decided_at: "2024-01-19T11:30:00Z",
              comments: "This platform will significantly improve our campaign efficiency",
              approved_amount: 45000
            }
          ],
          timeout_hours: 48,
          started_at: "2024-01-18T09:15:00Z",
          completed_at: "2024-01-19T11:30:00Z"
        },
        {
          step_number: 2,
          name: "Finance Approval",
          approval_level: "Level 2",
          status: "completed",
          required_approvers: 1,
          approvers: [
            {
              id: "user-002",
              name: "Michael Chen",
              role: "Finance Manager",
              email: "michael.chen@company.com"
            }
          ],
          decisions: [
            {
              approver_id: "user-002",
              approver_name: "Michael Chen",
              decision: "approved",
              decided_at: "2024-01-20T16:45:00Z",
              comments: "Budget allocation approved for marketing software",
              approved_amount: 45000
            }
          ],
          timeout_hours: 72,
          started_at: "2024-01-19T11:30:00Z",
          completed_at: "2024-01-20T16:45:00Z"
        }
      ]
    },
    created_at: "2024-01-18T09:15:00Z",
    updated_at: "2024-01-20T16:45:00Z"
  }
];
export const useFetchApprovals = () => {
  return useQuery<Approval[]>({
    queryKey: ['approvals'],
    queryFn: async () => {

      return mockApprovals;

      const response = await fetchClient(`/finance/capex/approvals`);


      if (!response.ok) {
        throw new Error('Failed to fetch approvals');

      }

      const data = await response.json();
      return data || [];
    },
  });
};