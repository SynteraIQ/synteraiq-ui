import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    // Mock statistics data
    const stats = {
      total: 5,
      pending: 2,
      approved: 1,
      rejected: 1,
      expired: 1,
      my_pending: 1,
      avg_response_time: 2.5,
      by_department: {
        'Facilities': 1,
        'IT': 1,
        'Marketing': 1,
        'HR': 1,
        'R&D': 1
      },
      by_priority: {
        'urgent': 1,
        'high': 2,
        'medium': 1,
        'low': 1
      },
      recent_activity: [
        {
          id: '1',
          action: 'approved',
          proposal_name: 'IT Infrastructure Upgrade',
          user: 'IT Director',
          timestamp: '2024-01-17T11:45:00Z'
        },
        {
          id: '2',
          action: 'rejected',
          proposal_name: 'Employee Training Program',
          user: 'HR Director',
          timestamp: '2024-01-18T15:30:00Z'
        },
        {
          id: '3',
          action: 'submitted',
          proposal_name: 'Marketing Campaign Launch',
          user: 'Mike Davis',
          timestamp: '2024-01-13T16:45:00Z'
        }
      ]
    };

    return NextResponse.json(stats);

  } catch (error) {
    console.error('Error fetching approval stats:', error);
    return NextResponse.json(
      { error: 'Failed to fetch approval statistics' },
      { status: 500 }
    );
  }
} 