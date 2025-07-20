import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    // In a real implementation, this would fetch from your backend API
    // For now, return mock data with workflow information
    const mockProposals = [
      {
        id: '3005bcb4-eedc-445d-a2b7-e4217e0938e4',
        proposal_id: 'CAPEX-20250719-19775A66',
        project_name: 'New Server Infrastructure',
        department: 'IT',
        amount: 150000,
        approval_status: 'approved',
        created_at: '2025-07-19T22:29:02.688633',
        updated_at: '2025-07-19T22:29:07.741169',
        workflow_id: 'capex-approval-26bdfd88',
        workflow_status: 'COMPLETED',
        approval_steps: [
          {
            id: '1',
            name: 'Initial Review',
            status: 'completed',
            approver: 'Manager',
            completed_at: '2025-07-19T22:29:03'
          },
          {
            id: '2',
            name: 'Department Approval',
            status: 'completed',
            approver: 'Director',
            completed_at: '2025-07-19T22:29:05'
          },
          {
            id: '3',
            name: 'Final Approval',
            status: 'completed',
            approver: 'Executive',
            completed_at: '2025-07-19T22:29:07'
          }
        ]
      },
      {
        id: 'b4988323-d51c-4f67-8979-1bfabf3460f9',
        proposal_id: 'CAPEX-20250719-3D8BFCE2',
        project_name: 'Database Upgrade Project',
        department: 'IT',
        amount: 75000,
        approval_status: 'approved',
        created_at: '2025-07-19T22:31:39.060332',
        updated_at: '2025-07-19T22:31:44.080923',
        workflow_id: 'capex-approval-aa704f4f',
        workflow_status: 'COMPLETED',
        approval_steps: [
          {
            id: '1',
            name: 'Initial Review',
            status: 'completed',
            approver: 'Manager',
            completed_at: '2025-07-19T22:31:40'
          },
          {
            id: '2',
            name: 'Department Approval',
            status: 'completed',
            approver: 'Director',
            completed_at: '2025-07-19T22:31:42'
          },
          {
            id: '3',
            name: 'Final Approval',
            status: 'completed',
            approver: 'Executive',
            completed_at: '2025-07-19T22:31:44'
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