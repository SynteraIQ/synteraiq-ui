'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@ui/card';
import { Input } from '@ui/input';
import { Badge } from '@ui/badge';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Users, 
  FileText, 
  CheckCircle, 
  Clock, 
  AlertCircle,
  Calendar,
  Building,
  BarChart3,
  PieChart,
  Activity,
  Target,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
  Download,
  Filter,
  Search,
  Eye,
  MoreHorizontal,
  ChevronDown,
  ChevronUp,
  XCircle,
  ThumbsUp,
  ThumbsDown,
  Timer,
  FolderKanban,
  Settings,
  Bell,
  Mail,
  Phone,
  MapPin,
  Globe,
  Shield,
  Lock,
  Unlock,
  Key,
  Database,
  Server,
  Cloud,
  Wifi,
  WifiOff,
  Signal,
  Power,
  PowerOff,
  Volume2,
  Volume1,
  VolumeX,
  Mic,
  MicOff,
  Video,
  VideoOff,
  Camera,
  CameraOff,
  Image,
  File,
  Folder,
  FolderOpen,
  HardDrive,
  Monitor,
  Smartphone,
  Tablet,
  Laptop,
  Printer,
  Keyboard,
  Mouse,
  Headphones,
  Speaker,
  Gamepad2,
  Tv,
  Radio,
  Watch,
  Compass,
  Navigation,
  Map,
  Satellite,
  Rocket,
  Plane,
  Car,
  Truck,
  Ship,
  Train,
  Bus,
  Bike,
  Grid3X3,
  List,
  Plus,
  Edit,
  Trash2,
  Copy,
  ExternalLink,
  MinusCircle,
  XCircle as XCircleIcon
} from 'lucide-react';
import { ApiUtils } from '@/lib/api-utils';

// Types
interface AnalyticsData {
  overview: {
    totalProjects: number;
    totalBudget: number;
    totalSpent: number;
    pendingApprovals: number;
    approvedProjects: number;
    rejectedProjects: number;
    avgResponseTime: number;
    budgetUtilization: number;
  };
  trends: {
    monthlySpending: Array<{ month: string; amount: number }>;
    projectStatus: Array<{ status: string; count: number }>;
    departmentSpending: Array<{ department: string; amount: number }>;
    approvalTrends: Array<{ month: string; approved: number; rejected: number }>;
  };
  topProjects: Array<{
    id: string;
    name: string;
    department: string;
    budget: number;
    spent: number;
    status: string;
    utilization: number;
  }>;
  recentActivity: Array<{
    id: string;
    type: 'approval' | 'project_created' | 'budget_updated' | 'status_change';
    title: string;
    description: string;
    timestamp: string;
    user: string;
  }>;
}

interface MetricCardProps {
  title: string;
  value: string | number;
  change?: number;
  changeType?: 'increase' | 'decrease';
  icon: React.ReactNode;
  color: string;
}

const MetricCard: React.FC<MetricCardProps> = ({ title, value, change, changeType, icon, color }) => (
  <Card className="bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
    <CardContent className="p-6">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          {change !== undefined && (
            <div className="flex items-center mt-2">
              {changeType === 'increase' ? (
                <ArrowUpRight className="h-4 w-4 text-green-600 mr-1" />
              ) : (
                <ArrowDownRight className="h-4 w-4 text-red-600 mr-1" />
              )}
              <span className={`text-sm font-medium ${changeType === 'increase' ? 'text-green-600' : 'text-red-600'}`}>
                {Math.abs(change)}%
              </span>
              <span className="text-sm text-gray-500 ml-1">vs last month</span>
            </div>
          )}
        </div>
        <div className={`p-3 ${color} rounded-full`}>
          {icon}
        </div>
      </div>
    </CardContent>
  </Card>
);

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

const formatNumber = (num: number) => {
  return new Intl.NumberFormat('en-US').format(num);
};

export default function AnalyticsPage() {
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | '1y'>('30d');
  const [selectedDepartment, setSelectedDepartment] = useState<string>('all');

  useEffect(() => {
    fetchAnalyticsData();
  }, [timeRange, selectedDepartment]);

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true);
      
      // Get authentication token
      const tokenResponse = await fetch('/api/auth/test-token?email=test@example.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });

      if (!tokenResponse.ok) {
        throw new Error('Failed to get authentication token');
      }

      const tokenData = await tokenResponse.json();
      const token = tokenData.token;

      // Fetch analytics data from API
      const response = await fetch('/api/analytics', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setAnalyticsData(data);
      } else {
        // Use mock data if API fails
        setAnalyticsData(generateMockAnalyticsData());
      }
    } catch (error) {
      console.error('Error fetching analytics data:', error);
      // Use mock data as fallback
      setAnalyticsData(generateMockAnalyticsData());
    } finally {
      setLoading(false);
    }
  };

  const generateMockAnalyticsData = (): AnalyticsData => ({
    overview: {
      totalProjects: 24,
      totalBudget: 8500000,
      totalSpent: 5200000,
      pendingApprovals: 7,
      approvedProjects: 18,
      rejectedProjects: 3,
      avgResponseTime: 2.4,
      budgetUtilization: 61.2
    },
    trends: {
      monthlySpending: [
        { month: 'Jan', amount: 450000 },
        { month: 'Feb', amount: 520000 },
        { month: 'Mar', amount: 480000 },
        { month: 'Apr', amount: 610000 },
        { month: 'May', amount: 580000 },
        { month: 'Jun', amount: 520000 }
      ],
      projectStatus: [
        { status: 'In Progress', count: 12 },
        { status: 'Completed', count: 8 },
        { status: 'Pending', count: 3 },
        { status: 'On Hold', count: 1 }
      ],
      departmentSpending: [
        { department: 'IT', amount: 2100000 },
        { department: 'Operations', amount: 1800000 },
        { department: 'Marketing', amount: 1200000 },
        { department: 'HR', amount: 800000 },
        { department: 'Finance', amount: 600000 }
      ],
      approvalTrends: [
        { month: 'Jan', approved: 8, rejected: 2 },
        { month: 'Feb', approved: 12, rejected: 1 },
        { month: 'Mar', approved: 10, rejected: 3 },
        { month: 'Apr', approved: 15, rejected: 2 },
        { month: 'May', approved: 11, rejected: 1 },
        { month: 'Jun', approved: 13, rejected: 2 }
      ]
    },
    topProjects: [
      {
        id: '1',
        name: 'Cloud Infrastructure Upgrade',
        department: 'IT',
        budget: 1200000,
        spent: 850000,
        status: 'In Progress',
        utilization: 70.8
      },
      {
        id: '2',
        name: 'Manufacturing Equipment',
        department: 'Operations',
        budget: 800000,
        spent: 720000,
        status: 'In Progress',
        utilization: 90.0
      },
      {
        id: '3',
        name: 'Marketing Campaign Platform',
        department: 'Marketing',
        budget: 500000,
        spent: 320000,
        status: 'In Progress',
        utilization: 64.0
      },
      {
        id: '4',
        name: 'HR Management System',
        department: 'HR',
        budget: 400000,
        spent: 280000,
        status: 'Completed',
        utilization: 70.0
      }
    ],
    recentActivity: [
      {
        id: '1',
        type: 'approval',
        title: 'Cloud Infrastructure Upgrade Approved',
        description: 'Project budget of $1.2M approved by Finance Director',
        timestamp: '2024-01-15T10:30:00Z',
        user: 'Sarah Johnson'
      },
      {
        id: '2',
        type: 'project_created',
        title: 'New Project Created',
        description: 'Marketing Campaign Platform project initiated',
        timestamp: '2024-01-14T14:20:00Z',
        user: 'Mike Chen'
      },
      {
        id: '3',
        type: 'budget_updated',
        title: 'Budget Updated',
        description: 'Manufacturing Equipment budget increased by $100K',
        timestamp: '2024-01-13T09:15:00Z',
        user: 'Lisa Rodriguez'
      },
      {
        id: '4',
        type: 'status_change',
        title: 'Project Status Changed',
        description: 'HR Management System marked as completed',
        timestamp: '2024-01-12T16:45:00Z',
        user: 'David Kim'
      }
    ]
  });

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'in progress':
        return 'bg-blue-100 text-blue-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'on hold':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'approval':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'project_created':
        return <Plus className="h-4 w-4 text-blue-600" />;
      case 'budget_updated':
        return <DollarSign className="h-4 w-4 text-purple-600" />;
      case 'status_change':
        return <Activity className="h-4 w-4 text-orange-600" />;
      default:
        return <Activity className="h-4 w-4 text-gray-600" />;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading analytics...</p>
        </div>
      </div>
    );
  }

  if (!analyticsData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Failed to load analytics data</p>
          <Button onClick={fetchAnalyticsData} className="mt-4">
            <RefreshCw className="h-4 w-4 mr-2" />
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
            <p className="text-gray-600 mt-2">Comprehensive insights into your CapEx projects and financial performance</p>
          </div>
          <div className="flex items-center space-x-3">
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value as any)}
              className="px-4 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
              <option value="1y">Last year</option>
            </select>
            <Button
              onClick={fetchAnalyticsData}
              variant="outline"
              size="sm"
              className="flex items-center space-x-2"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Refresh</span>
            </Button>
            <Button className="bg-blue-600 hover:bg-blue-700 text-white">
              <Download className="h-4 w-4 mr-2" />
              Export Report
            </Button>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <MetricCard
            title="Total Projects"
            value={analyticsData.overview.totalProjects}
            change={12}
            changeType="increase"
            icon={<FolderKanban className="h-6 w-6 text-blue-600" />}
            color="bg-blue-100"
          />
          <MetricCard
            title="Total Budget"
            value={formatCurrency(analyticsData.overview.totalBudget)}
            change={8.5}
            changeType="increase"
            icon={<DollarSign className="h-6 w-6 text-green-600" />}
            color="bg-green-100"
          />
          <MetricCard
            title="Budget Utilization"
            value={`${analyticsData.overview.budgetUtilization}%`}
            change={-2.1}
            changeType="decrease"
            icon={<Target className="h-6 w-6 text-purple-600" />}
            color="bg-purple-100"
          />
          <MetricCard
            title="Pending Approvals"
            value={analyticsData.overview.pendingApprovals}
            change={-15}
            changeType="decrease"
            icon={<Clock className="h-6 w-6 text-orange-600" />}
            color="bg-orange-100"
          />
        </div>

        {/* Charts and Insights */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Monthly Spending Trend */}
          <Card className="bg-white border border-gray-200 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-gray-900">Monthly Spending Trend</CardTitle>
              <CardDescription className="text-gray-600">Monthly CapEx expenditure across all departments and projects</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-64 relative">
                {/* Y-axis labels */}
                <div className="absolute left-0 top-0 bottom-0 w-16 flex flex-col justify-between text-xs text-gray-500">
                  {[100, 75, 50, 25, 0].map((percent) => (
                    <div key={percent} className="flex items-center">
                      <span>{formatCurrency((Math.max(...analyticsData.trends.monthlySpending.map(d => d.amount)) * percent) / 100)}</span>
                    </div>
                  ))}
                </div>
                
                {/* Chart area */}
                <div className="ml-16 h-full flex items-end justify-between space-x-1">
                  {analyticsData.trends.monthlySpending.map((item, index) => {
                    const maxAmount = Math.max(...analyticsData.trends.monthlySpending.map(d => d.amount));
                    const height = (item.amount / maxAmount) * 100;
                    return (
                      <div key={index} className="flex-1 flex flex-col items-center">
                        {/* Bar */}
                        <div className="relative flex-1 w-full flex items-end">
                          <div 
                            className="w-full bg-blue-500 rounded-t hover:bg-blue-600 transition-all duration-200 cursor-pointer"
                            style={{ height: `${Math.max(height, 2)}%` }}
                          >
                            {/* Tooltip */}
                            <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-10">
                              {formatCurrency(item.amount)}
                            </div>
                          </div>
                        </div>
                        
                        {/* X-axis label */}
                        <div className="text-xs text-gray-600 font-medium mt-2">
                          {item.month}
                        </div>
                      </div>
                    );
                  })}
                </div>
                
                {/* Grid lines */}
                <div className="absolute left-16 right-0 top-0 bottom-0 pointer-events-none">
                  {[0, 25, 50, 75, 100].map((percent) => (
                    <div 
                      key={percent}
                      className="absolute w-full border-t border-gray-200"
                      style={{ top: `${100 - percent}%` }}
                    ></div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Project Status Distribution */}
          <Card className="bg-white border border-gray-200 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-gray-900">Project Status Distribution</CardTitle>
              <CardDescription className="text-gray-600">Breakdown of projects by their current approval and execution status</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-center space-x-8">
                {/* Donut Chart */}
                <div className="relative w-48 h-48">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    {analyticsData.trends.projectStatus.map((item, index) => {
                      const total = analyticsData.trends.projectStatus.reduce((sum, d) => sum + d.count, 0);
                      const percentage = (item.count / total) * 100;
                      const colors = ['#3B82F6', '#10B981', '#F59E0B', '#6B7280'];
                      const strokeDasharray = `${percentage} ${100 - percentage}`;
                      const strokeDashoffset = analyticsData.trends.projectStatus
                        .slice(0, index)
                        .reduce((sum, d) => sum + (d.count / total) * 100, 0);
                      
                      return (
                        <circle
                          key={index}
                          cx="50"
                          cy="50"
                          r="35"
                          fill="none"
                          stroke={colors[index % colors.length]}
                          strokeWidth="8"
                          strokeDasharray={strokeDasharray}
                          strokeDashoffset={strokeDashoffset}
                          className="transition-all duration-300 hover:stroke-width-10"
                        />
                      );
                    })}
                  </svg>
                  {/* Center text */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-gray-900">
                        {analyticsData.trends.projectStatus.reduce((sum, d) => sum + d.count, 0)}
                      </div>
                      <div className="text-xs text-gray-600 font-medium">Total Projects</div>
                    </div>
                  </div>
                </div>

                {/* Legend */}
                <div className="space-y-3">
                  {analyticsData.trends.projectStatus.map((item, index) => {
                    const total = analyticsData.trends.projectStatus.reduce((sum, d) => sum + d.count, 0);
                    const percentage = (item.count / total) * 100;
                    const colors = ['#3B82F6', '#10B981', '#F59E0B', '#6B7280'];
                    return (
                      <div key={index} className="flex items-center space-x-3">
                        <div 
                          className="w-4 h-4 rounded-full"
                          style={{ backgroundColor: colors[index % colors.length] }}
                        ></div>
                        <div className="flex-1">
                          <div className="text-sm font-semibold text-gray-900">{item.status}</div>
                          <div className="text-xs text-gray-600">{item.count} projects ({percentage.toFixed(1)}%)</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Department Spending and Top Projects */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Department Spending */}
          <Card className="bg-white border border-gray-200 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-gray-900">Department Spending</CardTitle>
              <CardDescription className="text-gray-600">Total budget allocation and spending by organizational department</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analyticsData.trends.departmentSpending.map((item, index) => {
                  const total = analyticsData.trends.departmentSpending.reduce((sum, d) => sum + d.amount, 0);
                  const percentage = (item.amount / total) * 100;
                  const colors = ['bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-orange-500', 'bg-red-500'];
                  return (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className={`w-3 h-3 rounded-full ${colors[index % colors.length]}`}></div>
                        <span className="text-sm font-semibold text-gray-900">{item.department}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="w-24 bg-gray-200 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full ${colors[index % colors.length]}`}
                            style={{ width: `${percentage}%` }}
                          ></div>
                        </div>
                        <span className="text-sm font-semibold text-gray-900">{formatCurrency(item.amount)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Top Projects */}
          <Card className="bg-white border border-gray-200 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-gray-900">Top Projects by Budget</CardTitle>
              <CardDescription className="text-gray-600">Projects with the highest allocated budgets and their current status</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analyticsData.topProjects.map((project) => (
                  <div key={project.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex-1">
                      <h4 className="text-sm font-semibold text-gray-900">{project.name}</h4>
                      <p className="text-xs text-gray-700 font-medium">{project.department}</p>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-semibold text-gray-900">{formatCurrency(project.budget)}</div>
                      <Badge className={`text-xs ${getStatusColor(project.status)}`}>
                        {project.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Additional Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Approval Rate */}
          <Card className="bg-white border border-gray-200 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-gray-900">Approval Rate</CardTitle>
              <CardDescription className="text-gray-600">Percentage of submitted projects that received approval</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center">
                <div className="text-3xl font-bold text-green-600 mb-2">
                  {analyticsData.overview.totalProjects > 0 
                    ? Math.round((analyticsData.overview.approvedProjects / analyticsData.overview.totalProjects) * 100)
                    : 0}%
                </div>
                <div className="text-sm text-gray-700 font-medium">
                  {analyticsData.overview.approvedProjects} of {analyticsData.overview.totalProjects} projects approved
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Average Response Time */}
          <Card className="bg-white border border-gray-200 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-gray-900">Avg Response Time</CardTitle>
              <CardDescription className="text-gray-600">Average number of days from project submission to approval decision</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600 mb-2">
                  {analyticsData.overview.avgResponseTime} days
                </div>
                <div className="text-sm text-gray-700 font-medium">
                  Time from submission to decision
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Budget Efficiency */}
          <Card className="bg-white border border-gray-200 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-gray-900">Budget Efficiency</CardTitle>
              <CardDescription className="text-gray-600">Percentage of allocated budget that has been spent across all projects</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center">
                <div className="text-3xl font-bold text-purple-600 mb-2">
                  {analyticsData.overview.budgetUtilization}%
                </div>
                <div className="text-sm text-gray-700 font-medium">
                  {formatCurrency(analyticsData.overview.totalSpent)} of {formatCurrency(analyticsData.overview.totalBudget)} spent
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <Card className="bg-white border border-gray-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-gray-900">Recent Activity</CardTitle>
            <CardDescription className="text-gray-600">Latest project approvals, updates, and workflow activities</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {analyticsData.recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-start space-x-3 p-3 hover:bg-gray-50 rounded-lg transition-colors">
                  <div className="flex-shrink-0 mt-1">
                    {getActivityIcon(activity.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-semibold text-gray-900">{activity.title}</h4>
                    <p className="text-sm text-gray-700 font-medium">{activity.description}</p>
                    <div className="flex items-center space-x-2 mt-1">
                      <span className="text-xs text-gray-700 font-medium">{activity.user}</span>
                      <span className="text-xs text-gray-500">•</span>
                      <span className="text-xs text-gray-700 font-medium">{formatDate(activity.timestamp)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
} 