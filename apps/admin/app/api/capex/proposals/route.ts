import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    // In a real implementation, this would fetch from your backend API
    // For now, return mock data with workflow information
    const mockProposals = [
      {
        id: 'cp-0012',
        proposal_id: 'CP-0012',
        project_name: 'Network Infrastructure Upgrade',
        department: 'IT',
        amount: 12000000,
        budgeted_amount: 12000000,
        requested_amount: 12000000,
        approval_status: 'pending',
        created_at: '2025-07-25T10:00:00.000Z',
        updated_at: '2025-07-30T15:30:00.000Z',
        workflow_id: 'capex-approval-cp0012',
        workflow_status: 'IN_PROGRESS',
        approval_steps: [
          {
            id: '1',
            name: 'Initiator',
            status: 'completed',
            approver: 'Ravi Patel',
            completed_at: '2025-07-25T10:00:00.000Z'
          },
          {
            id: '2',
            name: 'Dept Head',
            status: 'pending',
            approver: 'Anita Sharma',
            completed_at: null
          },
          {
            id: '3',
            name: 'Finance',
            status: 'pending',
            approver: 'Vikram Rao',
            completed_at: null
          },
          {
            id: '4',
            name: 'Dy. CEO',
            status: 'pending',
            approver: 'Priya Mukherjee',
            completed_at: null
          },
          {
            id: '5',
            name: 'CEO',
            status: 'pending',
            approver: 'Andara Aran',
            completed_at: null
          }
        ]
      },
      {
        id: 'cp-0013',
        proposal_id: 'CP-0013',
        project_name: 'Software Development Initiative',
        department: 'Engineering',
        amount: 850000,
        budgeted_amount: 850000,
        requested_amount: 850000,
        approval_status: 'approved',
        created_at: '2025-07-20T09:15:00.000Z',
        updated_at: '2025-07-28T14:20:00.000Z',
        workflow_id: 'capex-approval-cp0013',
        workflow_status: 'COMPLETED',
        approval_steps: [
          {
            id: '1',
            name: 'Initiator',
            status: 'completed',
            approver: 'Sarah Chen',
            completed_at: '2025-07-20T09:15:00.000Z'
          },
          {
            id: '2',
            name: 'Dept Head',
            status: 'completed',
            approver: 'Michael Brown',
            completed_at: '2025-07-21T11:30:00.000Z'
          },
          {
            id: '3',
            name: 'Finance',
            status: 'completed',
            approver: 'Vikram Rao',
            completed_at: '2025-07-25T16:45:00.000Z'
          },
          {
            id: '4',
            name: 'Dy. CEO',
            status: 'completed',
            approver: 'Priya Mukherjee',
            completed_at: '2025-07-28T14:20:00.000Z'
          }
        ]
      },
      {
        id: 'cp-0014',
        proposal_id: 'CP-0014',
        project_name: 'Data Center Expansion',
        department: 'Infrastructure',
        amount: 2500000,
        budgeted_amount: 2500000,
        requested_amount: 2500000,
        approval_status: 'rejected',
        created_at: '2025-07-18T14:30:00.000Z',
        updated_at: '2025-07-26T09:15:00.000Z',
        workflow_id: 'capex-approval-cp0014',
        workflow_status: 'FAILED',
        approval_steps: [
          {
            id: '1',
            name: 'Initiator',
            status: 'completed',
            approver: 'David Kumar',
            completed_at: '2025-07-18T14:30:00.000Z'
          },
          {
            id: '2',
            name: 'Dept Head',
            status: 'completed',
            approver: 'Lisa Wong',
            completed_at: '2025-07-19T10:45:00.000Z'
          },
          {
            id: '3',
            name: 'Finance',
            status: 'failed',
            approver: 'Vikram Rao',
            completed_at: '2025-07-26T09:15:00.000Z'
          }
        ]
      },
      {
        id: 'cp-0015',
        proposal_id: 'CP-0015',
        project_name: 'Manufacturing Equipment Purchase',
        department: 'Operations',
        amount: 1750000,
        budgeted_amount: 1750000,
        requested_amount: 1750000,
        approval_status: 'on_hold',
        created_at: '2025-07-22T11:00:00.000Z',
        updated_at: '2025-07-29T13:45:00.000Z',
        workflow_id: 'capex-approval-cp0015',
        workflow_status: 'PAUSED',
        approval_steps: [
          {
            id: '1',
            name: 'Initiator',
            status: 'completed',
            approver: 'James Rodriguez',
            completed_at: '2025-07-22T11:00:00.000Z'
          },
          {
            id: '2',
            name: 'Dept Head',
            status: 'pending',
            approver: 'Maria Garcia',
            completed_at: null
          }
        ]
      },
      {
        id: 'cp-0016',
        proposal_id: 'CP-0016',
        project_name: 'Office Renovation',
        department: 'Facilities',
        amount: 450000,
        budgeted_amount: 450000,
        requested_amount: 450000,
        approval_status: 'on_hold',
        created_at: '2025-07-24T08:30:00.000Z',
        updated_at: '2025-07-30T10:15:00.000Z',
        workflow_id: 'capex-approval-cp0016',
        workflow_status: 'PAUSED',
        approval_steps: [
          {
            id: '1',
            name: 'Initiator',
            status: 'completed',
            approver: 'Emma Thompson',
            completed_at: '2025-07-24T08:30:00.000Z'
          },
          {
            id: '2',
            name: 'Dept Head',
            status: 'completed',
            approver: 'Robert Kim',
            completed_at: '2025-07-25T14:20:00.000Z'
          },
          {
            id: '3',
            name: 'Finance',
            status: 'pending',
            approver: 'Vikram Rao',
            completed_at: null
          }
        ]
      }
    ];

    return NextResponse.json({
      success: true,
      proposals: mockProposals
    });
  } catch (error) {
    console.error('Error fetching proposals:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch proposals' },
      { status: 500 }
    );
  }
} 