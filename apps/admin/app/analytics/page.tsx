'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@ui/card';
import { getToken } from '@/lib/api';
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
import { env } from '@/config/env';
import { AIPopup } from '@synteraiq/design-system';
import { useToggle } from '@synteraiq/utils';
import AssistantFlow from './assistant/AssistantFlow';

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
  const { isOpen: isAIPopupOpen, toggle: toggleAIPopup, close: closeAIPopup } = useToggle(false);

  useEffect(() => {
    fetchAnalyticsData();
  }, [timeRange, selectedDepartment]);

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true);

      // Get authentication token and fetch analytics data from backend
      const token = await getToken();
      const response = await fetch(`${env.API_URL}/analytics`, {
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
        console.warn('Analytics API failed, using mock data');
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
      totalProjects: 5,
      totalBudget: 1200000,
      totalSpent: 850000,
      pendingApprovals: 2,
      approvedProjects: 4,
      rejectedProjects: 0,
      avgResponseTime: 1.5,
      budgetUtilization: 70.8
    },
    trends: {
      monthlySpending: [
        { month: 'Apr', amount: 180000 },
        { month: 'May', amount: 220000 },
        { month: 'Jun', amount: 280000 }
      ],
      projectStatus: [
        { status: 'In Progress', count: 3 },
        { status: 'Completed', count: 2 }
      ],
      departmentSpending: [
        { department: 'IT', amount: 650000 },
        { department: 'Operations', amount: 350000 },
        { department: 'Marketing', amount: 200000 }
      ],
      approvalTrends: [
        { month: 'Apr', approved: 2, rejected: 0 },
        { month: 'May', approved: 2, rejected: 0 },
        { month: 'Jun', approved: 1, rejected: 0 }
      ]
    },
    topProjects: [
      {
        id: '1',
        name: 'Cloud Infrastructure Upgrade',
        department: 'IT',
        budget: 450000,
        spent: 320000,
        status: 'In Progress',
        utilization: 71.1
      },
      {
        id: '2',
        name: 'Manufacturing Equipment',
        department: 'Operations',
        budget: 350000,
        spent: 280000,
        status: 'In Progress',
        utilization: 80.0
      }
    ],
    recentActivity: [
      {
        id: '1',
        type: 'approval',
        title: 'Manufacturing Equipment Approved',
        description: 'Project budget of $350K approved by Finance Director',
        timestamp: '2024-01-15T10:30:00Z',
        user: 'Sarah Johnson'
      },
      {
        id: '2',
        type: 'status_change',
        title: 'Marketing Platform Completed',
        description: 'Project successfully completed under budget',
        timestamp: '2024-01-14T14:20:00Z',
        user: 'Mike Chen'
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
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-purple-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Enhanced Header */}
        <div className="flex items-center justify-between mb-12">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-purple-800 bg-clip-text text-transparent">AI Insights</h1>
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
              className="flex items-center space-x-2 hover:shadow-md transition-all duration-300"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Refresh</span>
            </Button>
            <Button className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white shadow-lg hover:shadow-xl transition-all duration-300">
              <Download className="h-4 w-4 mr-2" />
              Export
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
      </div>

      {/* AI Assistant Popup */}
      <AIPopup
        title="Analytics Assistant"
        isOpen={isAIPopupOpen}
        onToggle={toggleAIPopup}
        onClose={closeAIPopup}
      >
        <div className="p-4">
          <AssistantFlow />
        </div>
      </AIPopup>
    </div>
  );
} 