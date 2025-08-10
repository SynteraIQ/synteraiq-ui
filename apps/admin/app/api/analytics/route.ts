import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    // Get authentication token from headers
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.substring(7);
    
    // Validate token (you can add more validation here)
    if (!token) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    // Get query parameters for filtering
    const { searchParams } = new URL(request.url);
    const timeRange = searchParams.get('timeRange') || '30d';
    const department = searchParams.get('department') || 'all';

    // Fetch analytics data from backend API
    const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000';
    
    // Fetch projects data
    const projectsResponse = await fetch(`${baseUrl}/api/projects`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    const projects = projectsResponse.ok ? await projectsResponse.json() : [];

    // Fetch approvals data
    const approvalsResponse = await fetch(`${baseUrl}/api/approvals`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    const approvals = approvalsResponse.ok ? await approvalsResponse.json() : [];

    // Fetch workflows data
    const workflowsResponse = await fetch(`${baseUrl}/api/workflows`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    const workflows = workflowsResponse.ok ? await workflowsResponse.json() : [];

    // Calculate analytics data
    const analyticsData = calculateAnalyticsData(projects, approvals, workflows, timeRange, department);

    return NextResponse.json(analyticsData);
  } catch (error) {
    console.error('Error fetching analytics data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch analytics data' },
      { status: 500 }
    );
  }
}

function calculateAnalyticsData(projects: any[], approvals: any[], workflows: any[], timeRange: string, department: string) {
  // Filter data based on time range and department
  const filteredProjects = filterDataByTimeRange(projects, timeRange);
  const filteredApprovals = filterDataByTimeRange(approvals, timeRange);

  // Calculate overview metrics
  const totalProjects = filteredProjects.length;
  const totalBudget = filteredProjects.reduce((sum, project) => sum + (project.budget_amount || 0), 0);
  const totalSpent = filteredProjects.reduce((sum, project) => sum + (project.spent_amount || 0), 0);
  const pendingApprovals = filteredApprovals.filter(a => a.status === 'pending_approval').length;
  const approvedProjects = filteredProjects.filter(p => p.status === 'approved').length;
  const rejectedProjects = filteredProjects.filter(p => p.status === 'rejected').length;
  const budgetUtilization = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;

  // Calculate average response time (mock calculation)
  const avgResponseTime = 2.4; // This would be calculated from actual approval timestamps

  // Generate monthly spending trend
  const monthlySpending = generateMonthlySpendingTrend(filteredProjects);

  // Generate project status distribution
  const projectStatus = generateProjectStatusDistribution(filteredProjects);

  // Generate department spending
  const departmentSpending = generateDepartmentSpending(filteredProjects);

  // Generate approval trends
  const approvalTrends = generateApprovalTrends(filteredApprovals);

  // Get top projects by budget
  const topProjects = getTopProjectsByBudget(filteredProjects);

  // Generate recent activity
  const recentActivity = generateRecentActivity(projects, approvals, workflows);

  return {
    overview: {
      totalProjects,
      totalBudget,
      totalSpent,
      pendingApprovals,
      approvedProjects,
      rejectedProjects,
      avgResponseTime,
      budgetUtilization: Math.round(budgetUtilization * 10) / 10
    },
    trends: {
      monthlySpending,
      projectStatus,
      departmentSpending,
      approvalTrends
    },
    topProjects,
    recentActivity
  };
}

function filterDataByTimeRange(data: any[], timeRange: string) {
  const now = new Date();
  let startDate: Date;

  switch (timeRange) {
    case '7d':
      startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      break;
    case '30d':
      startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      break;
    case '90d':
      startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
      break;
    case '1y':
      startDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
      break;
    default:
      startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  }

  return data.filter(item => {
    const itemDate = new Date(item.created_at || item.request_date || item.submitted_date);
    return itemDate >= startDate;
  });
}

function generateMonthlySpendingTrend(projects: any[]) {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const currentYear = new Date().getFullYear();
  
  return months.map((month, index) => {
    const monthProjects = projects.filter(project => {
      const projectDate = new Date(project.created_at || project.request_date);
      return projectDate.getMonth() === index && projectDate.getFullYear() === currentYear;
    });
    
    const amount = monthProjects.reduce((sum, project) => sum + (project.spent_amount || 0), 0);
    return { month, amount };
  });
}

function generateProjectStatusDistribution(projects: any[]) {
  const statusCounts: { [key: string]: number } = {};
  
  projects.forEach(project => {
    const status = project.status || 'unknown';
    statusCounts[status] = (statusCounts[status] || 0) + 1;
  });

  return Object.entries(statusCounts).map(([status, count]) => ({
    status: status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' '),
    count
  }));
}

function generateDepartmentSpending(projects: any[]) {
  const departmentSpending: { [key: string]: number } = {};
  
  projects.forEach(project => {
    const department = project.department || 'Unknown';
    departmentSpending[department] = (departmentSpending[department] || 0) + (project.budget_amount || 0);
  });

  return Object.entries(departmentSpending)
    .map(([department, amount]) => ({ department, amount }))
    .sort((a, b) => b.amount - a.amount);
}

function generateApprovalTrends(approvals: any[]) {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const currentYear = new Date().getFullYear();
  
  return months.map((month, index) => {
    const monthApprovals = approvals.filter(approval => {
      const approvalDate = new Date(approval.request_date || approval.created_at);
      return approvalDate.getMonth() === index && approvalDate.getFullYear() === currentYear;
    });
    
    const approved = monthApprovals.filter(a => a.status === 'approved').length;
    const rejected = monthApprovals.filter(a => a.status === 'rejected').length;
    
    return { month, approved, rejected };
  });
}

function getTopProjectsByBudget(projects: any[]) {
  return projects
    .sort((a, b) => (b.budget_amount || 0) - (a.budget_amount || 0))
    .slice(0, 4)
    .map(project => ({
      id: project.id,
      name: project.name || project.project_name || 'Unnamed Project',
      department: project.department || 'Unknown',
      budget: project.budget_amount || 0,
      spent: project.spent_amount || 0,
      status: project.status || 'unknown',
      utilization: project.budget_amount > 0 ? ((project.spent_amount || 0) / project.budget_amount) * 100 : 0
    }));
}

function generateRecentActivity(projects: any[], approvals: any[], workflows: any[]) {
  const activities: any[] = [];
  
  // Add project activities
  projects.slice(0, 2).forEach(project => {
    activities.push({
      id: `project-${project.id}`,
      type: 'project_created',
      title: `New Project Created`,
      description: `${project.name || project.project_name || 'Unnamed Project'} project initiated`,
      timestamp: project.created_at || new Date().toISOString(),
      user: project.created_by || 'System'
    });
  });

  // Add approval activities
  approvals.slice(0, 2).forEach(approval => {
    activities.push({
      id: `approval-${approval.id}`,
      type: 'approval',
      title: `${approval.proposal_name || 'Project'} ${approval.status === 'approved' ? 'Approved' : 'Rejected'}`,
      description: `Project ${approval.status === 'approved' ? 'approved' : 'rejected'} by ${approval.approver || 'System'}`,
      timestamp: approval.updated_at || approval.request_date || new Date().toISOString(),
      user: approval.approver || 'System'
    });
  });

  // Sort by timestamp and return latest 4
  return activities
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 4);
} 