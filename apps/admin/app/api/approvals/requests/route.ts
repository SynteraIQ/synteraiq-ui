import { NextRequest, NextResponse } from 'next/server';

// Mock data for development
const mockApprovals = [
  {
    id: '1',
    workflow_id: 'wf-001',
    proposal_name: 'New Office Building Project',
    department: 'Facilities',
    amount: 2500000,
    requester_name: 'John Smith',
    requester_email: 'john.smith@company.com',
    request_date: '2024-01-15T10:30:00Z',
    due_date: '2024-01-22T17:00:00Z',
    priority: 'high',
    status: 'pending',
    description: 'Construction of new office building with modern amenities',
    approval_level: 'Director',
    current_step: 2,
    total_steps: 3,
    attachments: [
      { name: 'project_proposal.pdf', url: '#', size: 2048576 },
      { name: 'budget_breakdown.xlsx', url: '#', size: 512000 }
    ],
    comments: [
      { user: 'Finance Team', comment: 'Budget looks reasonable', timestamp: '2024-01-16T14:20:00Z' }
    ]
  },
  {
    id: '2',
    workflow_id: 'wf-002',
    proposal_name: 'IT Infrastructure Upgrade',
    department: 'IT',
    amount: 850000,
    requester_name: 'Sarah Johnson',
    requester_email: 'sarah.johnson@company.com',
    request_date: '2024-01-14T09:15:00Z',
    due_date: '2024-01-21T17:00:00Z',
    priority: 'medium',
    status: 'approved',
    description: 'Upgrade server infrastructure and network equipment',
    approval_level: 'Manager',
    current_step: 3,
    total_steps: 3,
    attachments: [
      { name: 'technical_specs.pdf', url: '#', size: 1536000 }
    ],
    comments: [
      { user: 'IT Director', comment: 'Approved - critical for security', timestamp: '2024-01-17T11:45:00Z' }
    ]
  },
  {
    id: '3',
    workflow_id: 'wf-003',
    proposal_name: 'Marketing Campaign Launch',
    department: 'Marketing',
    amount: 320000,
    requester_name: 'Mike Davis',
    requester_email: 'mike.davis@company.com',
    request_date: '2024-01-13T16:45:00Z',
    due_date: '2024-01-20T17:00:00Z',
    priority: 'urgent',
    status: 'pending',
    description: 'Q1 marketing campaign for new product launch',
    approval_level: 'VP',
    current_step: 1,
    total_steps: 2,
    attachments: [
      { name: 'campaign_brief.pdf', url: '#', size: 1024000 },
      { name: 'media_plan.xlsx', url: '#', size: 256000 }
    ]
  },
  {
    id: '4',
    workflow_id: 'wf-004',
    proposal_name: 'Employee Training Program',
    department: 'HR',
    amount: 125000,
    requester_name: 'Lisa Chen',
    requester_email: 'lisa.chen@company.com',
    request_date: '2024-01-12T13:20:00Z',
    due_date: '2024-01-19T17:00:00Z',
    priority: 'low',
    status: 'rejected',
    description: 'Comprehensive training program for new employees',
    approval_level: 'Manager',
    current_step: 2,
    total_steps: 2,
    attachments: [
      { name: 'training_proposal.pdf', url: '#', size: 768000 }
    ],
    comments: [
      { user: 'HR Director', comment: 'Rejected - budget constraints', timestamp: '2024-01-18T15:30:00Z' }
    ]
  },
  {
    id: '5',
    workflow_id: 'wf-005',
    proposal_name: 'Research & Development Lab',
    department: 'R&D',
    amount: 1800000,
    requester_name: 'Dr. Robert Wilson',
    requester_email: 'robert.wilson@company.com',
    request_date: '2024-01-11T11:00:00Z',
    due_date: '2024-01-18T17:00:00Z',
    priority: 'high',
    status: 'expired',
    description: 'New R&D laboratory for product development',
    approval_level: 'CEO',
    current_step: 1,
    total_steps: 4,
    attachments: [
      { name: 'lab_design.pdf', url: '#', size: 3072000 },
      { name: 'equipment_list.xlsx', url: '#', size: 384000 }
    ]
  }
];

export async function GET(request: NextRequest) {
  try {
    // Get query parameters
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const priority = searchParams.get('priority');
    const search = searchParams.get('search');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');

    // Filter approvals based on query parameters
    let filteredApprovals = mockApprovals;

    if (status && status !== 'all') {
      filteredApprovals = filteredApprovals.filter(approval => approval.status === status);
    }

    if (priority && priority !== 'all') {
      filteredApprovals = filteredApprovals.filter(approval => approval.priority === priority);
    }

    if (search) {
      const searchLower = search.toLowerCase();
      filteredApprovals = filteredApprovals.filter(approval =>
        approval.proposal_name.toLowerCase().includes(searchLower) ||
        approval.requester_name.toLowerCase().includes(searchLower) ||
        approval.department.toLowerCase().includes(searchLower)
      );
    }

    // Pagination
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedApprovals = filteredApprovals.slice(startIndex, endIndex);

    return NextResponse.json({
      items: paginatedApprovals,
      total: filteredApprovals.length,
      page,
      limit,
      totalPages: Math.ceil(filteredApprovals.length / limit)
    });

  } catch (error) {
    console.error('Error fetching approval requests:', error);
    return NextResponse.json(
      { error: 'Failed to fetch approval requests' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Handle approval/rejection
    const { approvalId, action, comment } = body;
    
    // Mock response - in real implementation, this would update the database
    console.log(`Approval ${approvalId} ${action} with comment: ${comment}`);
    
    return NextResponse.json({
      success: true,
      message: `Approval ${action} successfully`,
      approvalId
    });

  } catch (error) {
    console.error('Error processing approval action:', error);
    return NextResponse.json(
      { error: 'Failed to process approval action' },
      { status: 500 }
    );
  }
} 