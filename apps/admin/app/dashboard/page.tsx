"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../../../../packages/ui-kit/components/card";
import { Button } from "../../../../packages/ui-kit/components/button";
import { Badge } from "../../../../packages/ui-kit/components/badge";
import { 
  BarChart3, 
  DollarSign, 
  FileText, 
  Users, 
  CheckCircle, 
  Clock, 
  AlertTriangle,
  TrendingUp,
  Building,
  Upload,
  ArrowUpRight,
  Activity,
  Target,
  Zap,
  Plus,
  MoreHorizontal,
  Eye,
  Download
} from "lucide-react";

interface DashboardStats {
  totalProjects: number;
  pendingApprovals: number;
  totalBudget: number;
  activeUsers: number;
  completedProjects: number;
  overdueProjects: number;
}

interface RecentActivity {
  id: string;
  type: string;
  title: string;
  description: string;
  timestamp: string;
  status: "pending" | "approved" | "rejected" | "completed";
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({
    totalProjects: 0,
    pendingApprovals: 0,
    totalBudget: 0,
    activeUsers: 0,
    completedProjects: 0,
    overdueProjects: 0,
  });

  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate loading dashboard data
    const loadDashboardData = async () => {
      setLoading(true);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock data
      setStats({
        totalProjects: 24,
        pendingApprovals: 8,
        totalBudget: 12500000,
        activeUsers: 12,
        completedProjects: 16,
        overdueProjects: 3,
      });

      setRecentActivity([
        {
          id: "1",
          type: "proposal",
          title: "New Terminal Construction",
          description: "Proposal submitted for new terminal construction project",
          timestamp: "2 hours ago",
          status: "pending",
        },
        {
          id: "2",
          type: "approval",
          title: "Equipment Purchase Approved",
          description: "Security equipment purchase approved by Finance",
          timestamp: "4 hours ago",
          status: "approved",
        },
        {
          id: "3",
          type: "project",
          title: "Runway Extension",
          description: "Runway extension project completed successfully",
          timestamp: "1 day ago",
          status: "completed",
        },
        {
          id: "4",
          type: "proposal",
          title: "IT Infrastructure Upgrade",
          description: "IT infrastructure upgrade proposal under review",
          timestamp: "2 days ago",
          status: "pending",
        },
      ]);

      setLoading(false);
    };

    loadDashboardData();
  }, []);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
      case "pending":
        return "bg-amber-500/10 text-amber-400 border-amber-500/20";
      case "rejected":
        return "bg-red-500/10 text-red-400 border-red-500/20";
      case "completed":
        return "bg-blue-500/10 text-blue-400 border-blue-500/20";
      default:
        return "bg-gray-500/10 text-gray-400 border-gray-500/20";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "approved":
        return <CheckCircle className="w-4 h-4" />;
      case "pending":
        return <Clock className="w-4 h-4" />;
      case "rejected":
        return <AlertTriangle className="w-4 h-4" />;
      case "completed":
        return <CheckCircle className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-950">
        <div className="text-center">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-gray-800 border-t-blue-500 rounded-full animate-spin"></div>
            <div className="absolute inset-0 w-16 h-16 border-4 border-transparent border-t-purple-500 rounded-full animate-spin" style={{ animationDelay: '0.5s' }}></div>
          </div>
          <p className="mt-6 text-gray-400 font-medium">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Header */}
      <div className="bg-gray-900/50 backdrop-blur-xl border-b border-gray-800 px-6 lg:px-8 py-6 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 rounded-2xl flex items-center justify-center shadow-lg">
                  <Activity className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-white via-gray-100 to-gray-300 bg-clip-text text-transparent">
                    Dashboard
                  </h1>
                  <p className="text-gray-400 text-sm">CapEx Management Overview</p>
                </div>
              </div>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" className="border-gray-700 hover:bg-gray-800 text-gray-300 hover:text-white">
                <Upload className="w-4 h-4 mr-2" />
                Upload AOP
              </Button>
              <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg">
                <Plus className="w-4 h-4 mr-2" />
                New Proposal
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6 mb-12">
          {[
            {
              label: "Total Projects",
              value: stats.totalProjects,
              icon: <Building className="w-5 h-5" />,
              gradient: "from-blue-500 to-blue-600",
              bg: "bg-blue-500/10",
              text: "text-blue-400",
              border: "border-blue-500/20"
            },
            {
              label: "Pending Approvals",
              value: stats.pendingApprovals,
              icon: <Clock className="w-5 h-5" />,
              gradient: "from-amber-500 to-orange-500",
              bg: "bg-amber-500/10",
              text: "text-amber-400",
              border: "border-amber-500/20"
            },
            {
              label: "Total Budget",
              value: formatCurrency(stats.totalBudget),
              icon: <DollarSign className="w-5 h-5" />,
              gradient: "from-emerald-500 to-green-600",
              bg: "bg-emerald-500/10",
              text: "text-emerald-400",
              border: "border-emerald-500/20"
            },
            {
              label: "Active Users",
              value: stats.activeUsers,
              icon: <Users className="w-5 h-5" />,
              gradient: "from-purple-500 to-indigo-600",
              bg: "bg-purple-500/10",
              text: "text-purple-400",
              border: "border-purple-500/20"
            },
            {
              label: "Completed",
              value: stats.completedProjects,
              icon: <CheckCircle className="w-5 h-5" />,
              gradient: "from-green-500 to-emerald-600",
              bg: "bg-green-500/10",
              text: "text-green-400",
              border: "border-green-500/20"
            },
            {
              label: "Overdue",
              value: stats.overdueProjects,
              icon: <AlertTriangle className="w-5 h-5" />,
              gradient: "from-red-500 to-pink-600",
              bg: "bg-red-500/10",
              text: "text-red-400",
              border: "border-red-500/20"
            },
          ].map((stat) => (
            <Card
              key={stat.label}
              className="group relative overflow-hidden border border-gray-800 bg-gray-900/50 backdrop-blur-sm shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-1"
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${stat.gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-300`}></div>
              <CardContent className="p-6 relative">
                <div className="flex items-center justify-between">
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{stat.label}</p>
                    <p className="text-2xl lg:text-3xl font-bold text-white">{stat.value}</p>
                  </div>
                  <div className={`w-12 h-12 ${stat.bg} ${stat.border} rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-shadow`}>
                    <div className={stat.text}>{stat.icon}</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 mb-12">
          {/* Chart Section */}
          <div className="xl:col-span-2">
            <Card className="border border-gray-800 bg-gray-900/50 backdrop-blur-sm shadow-xl">
              <CardHeader className="pb-4 border-b border-gray-800">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-3 text-xl font-bold text-white">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                      <TrendingUp className="w-5 h-5 text-white" />
                    </div>
                    Budget Utilization
                  </CardTitle>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="sm" className="text-gray-400 hover:text-white hover:bg-gray-800">
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="sm" className="text-gray-400 hover:text-white hover:bg-gray-800">
                      <Download className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="sm" className="text-gray-400 hover:text-white hover:bg-gray-800">
                      <MoreHorizontal className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                <div className="h-80 bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl flex items-center justify-center border-2 border-dashed border-gray-700">
                  <div className="text-center space-y-4">
                    <div className="w-20 h-20 bg-gradient-to-br from-gray-800 to-gray-700 rounded-2xl flex items-center justify-center mx-auto shadow-lg">
                      <BarChart3 className="w-10 h-10 text-gray-500" />
                    </div>
                    <div>
                      <p className="text-gray-300 font-medium">Chart visualization</p>
                      <p className="text-gray-500 text-sm">Will be implemented here</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Activity */}
          <div>
            <Card className="border border-gray-800 bg-gray-900/50 backdrop-blur-sm shadow-xl h-full">
              <CardHeader className="pb-4 border-b border-gray-800">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-3 text-xl font-bold text-white">
                    <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg">
                      <Activity className="w-5 h-5 text-white" />
                    </div>
                    Recent Activity
                  </CardTitle>
                  <Button variant="ghost" size="sm" className="text-gray-400 hover:text-white hover:bg-gray-800">
                    View All
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-4">
                  {recentActivity.map((activity) => (
                    <div key={activity.id} className="group flex items-start gap-4 p-4 rounded-xl hover:bg-gray-800/50 transition-colors border border-transparent hover:border-gray-700">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${getStatusColor(activity.status)} shadow-lg`}>
                        {getStatusIcon(activity.status)}
                      </div>
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-center justify-between">
                          <h4 className="text-sm font-semibold text-white truncate group-hover:text-gray-200">
                            {activity.title}
                          </h4>
                          <Badge className={`${getStatusColor(activity.status)} text-xs font-medium`}>
                            {activity.status}
                          </Badge>
                        </div>
                        <p className="text-xs text-gray-400 leading-relaxed">
                          {activity.description}
                        </p>
                        <p className="text-xs text-gray-500">
                          {activity.timestamp}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Quick Actions */}
        <Card className="border border-gray-800 bg-gray-900/50 backdrop-blur-sm shadow-xl">
          <CardHeader className="pb-6 border-b border-gray-800">
            <CardTitle className="flex items-center gap-3 text-xl font-bold text-white">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center shadow-lg">
                <Zap className="w-5 h-5 text-white" />
              </div>
              Quick Actions
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { 
                  label: "Create Proposal", 
                  icon: <FileText className="w-6 h-6" />,
                  gradient: "from-blue-500 to-blue-600",
                  description: "Start a new CapEx proposal"
                },
                { 
                  label: "Upload AOP", 
                  icon: <Upload className="w-6 h-6" />,
                  gradient: "from-emerald-500 to-green-600",
                  description: "Upload Annual Operating Plan"
                },
                { 
                  label: "Invite Users", 
                  icon: <Users className="w-6 h-6" />,
                  gradient: "from-purple-500 to-indigo-600",
                  description: "Add team members"
                },
                { 
                  label: "View Reports", 
                  icon: <BarChart3 className="w-6 h-6" />,
                  gradient: "from-orange-500 to-red-600",
                  description: "Analytics & insights"
                },
              ].map((action) => (
                <Button
                  key={action.label}
                  variant="outline"
                  className="group h-32 flex-col rounded-2xl border-gray-700 bg-gray-800/50 hover:bg-gray-800 hover:border-gray-600 hover:shadow-xl transition-all duration-300 text-left p-6"
                >
                  <div className={`w-12 h-12 bg-gradient-to-br ${action.gradient} rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform shadow-lg`}>
                    <div className="text-white">{action.icon}</div>
                  </div>
                  <div className="space-y-1">
                    <span className="font-semibold text-white text-sm">{action.label}</span>
                    <p className="text-xs text-gray-400">{action.description}</p>
                  </div>
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
} 