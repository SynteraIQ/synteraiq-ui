import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    // In a real implementation, this would fetch from your backend API
    // For now, return mock data
    const mockWorkflows = [
      {
        workflow_id: 'capex-approval-26bdfd88',
        run_id: '019824ce-1670-7864-96bc-b974432aebb9',
        workflow_type: 'CapExApprovalWorkflow',
        status: 'COMPLETED',
        start_time: '2025-07-19T22:29:02.704550+00:00',
        close_time: '2025-07-19T22:29:07.741169+00:00',
        execution_time: 5
      },
      {
        workflow_id: 'capex-approval-aa704f4f',
        run_id: '019824d0-7938-7167-8916-e74332c254b8',
        workflow_type: 'CapExApprovalWorkflow',
        status: 'COMPLETED',
        start_time: '2025-07-19T22:31:39.064092+00:00',
        close_time: '2025-07-19T22:31:44.080923+00:00',
        execution_time: 5
      }
    ];

    return NextResponse.json({
      success: true,
      workflows: mockWorkflows
    });
  } catch (error) {
    console.error('Error fetching workflows:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch workflows' },
      { status: 500 }
    );
  }
} 