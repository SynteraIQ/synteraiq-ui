import { Button } from "@ui/button";
import { Card, CardContent } from "@ui/card";
import {
  CheckCircle,
  Clock,
  Upload,
  FolderOpen,
  BarChart,
  Plus,
  TrendingUp,
  Users,
  DollarSign,
  AlertCircle,
  Loader,
} from "lucide-react";
import { type UserInfo } from "../lib/auth-service";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { StepSequence, type Step } from "./ui/step-sequence";
import { ActivityItem } from "./ui/activity-item";

interface ImprovedCapExLandingProps {
  user: UserInfo;
}

// Role-based UI messaging function
function getUserRoleUI(role: string) {
  switch (role) {
    case "individual":
      return "Follow the steps below to get started with your CapEx workflow.";

    case "admin":
      return "Manage users, roles, and system settings from your admin dashboard.";

    case "finance":
      return "Review financial hygiene, process approvals, and track IO/WBS creation.";

    case "spg":
      return "Coordinate cross-utilization budgets and oversee project fund allocation.";

    default:
      return "Welcome to Beezops. Please select a valid role.";
  }
}

export default function ImprovedCapExLanding({ user }: ImprovedCapExLandingProps) {
  const router = useRouter();
  const [loadingStates, setLoadingStates] = useState<Record<string, boolean>>({});

  const handleStepAction = (stepId: string, route: string) => {
    setLoadingStates(prev => ({ ...prev, [stepId]: true }));
    // Simulate a brief loading state
    setTimeout(() => {
      setLoadingStates(prev => ({ ...prev, [stepId]: false }));
      router.push(route);
    }, 800);
  };

  // Define workflow steps with improved status logic
  const workflowSteps: Step[] = [
    {
      id: "upload-aop",
      number: 1,
      title: "Upload AOP",
      description: "Upload your Approved Project List to initialize budget lines and establish project baseline.",
      icon: <Upload className="w-4 h-4" />,
      buttonText: "Upload AOP",
      status: "active", // This would be dynamic based on user progress
      loading: loadingStates["upload-aop"],
      onClick: () => handleStepAction("upload-aop", "/upload-aop")
    },
    {
      id: "create-project", 
      number: 2,
      title: "Create Project",
      description: "Start a CapEx request from your uploaded AOP data with guided form assistance.",
      icon: <Plus className="w-4 h-4" />,
      buttonText: "Create Project",
      status: "pending", // Would be "active" after step 1 completion
      loading: loadingStates["create-project"],
      onClick: () => handleStepAction("create-project", "/capex-request")
    },
    {
      id: "track-approvals",
      number: 3, 
      title: "Track Approvals",
      description: "Monitor project status, approval SLAs, and workflow progress in real-time.",
      icon: <BarChart className="w-4 h-4" />,
      buttonText: "Go to Projects",
      status: "pending", // Would be "active" after step 2 completion
      loading: loadingStates["track-approvals"],
      onClick: () => handleStepAction("track-approvals", "/projects")
    }
  ];

  // Sample activity data with improved status indicators
  const recentActivities = [
    {
      id: "1",
      title: "AOP file uploaded successfully",
      timestamp: "2 hours ago",
      status: "success" as const,
      statusIcon: <CheckCircle className="w-4 h-4" />,
      details: "budget-2024-q1.xlsx processed"
    },
    {
      id: "2", 
      title: "New CapEx proposal submitted",
      timestamp: "4 hours ago",
      status: "warning" as const,
      statusIcon: <Clock className="w-4 h-4" />,
      details: "Awaiting finance review"
    },
    {
      id: "3",
      title: "Project \"Cloud Infrastructure\" approved", 
      timestamp: "1 day ago",
      status: "success" as const,
      statusIcon: <CheckCircle className="w-4 h-4" />,
      details: "$125,000 budget allocated"
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Enhanced Header Section */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Welcome back, {user.first_name}
              </h1>
              <p className="text-sm text-gray-600">
                You're using Beezops as a{" "}
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                  {user.roles?.[0]?.charAt(0).toUpperCase() +
                    user.roles?.[0]?.slice(1) || "Individual"}{" "}
                  User
                </span>
              </p>
            </div>
            
            {/* Enhanced Profile Section */}
            <div className="flex items-center space-x-4">
              {/* Notifications */}
              <div className="relative">
                <Button variant="outline" size="icon" className="relative">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-5 5v-5zM9 9h6l-6-6v6z" />
                  </svg>
                  <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full text-xs text-white flex items-center justify-center">
                    3
                  </span>
                </Button>
              </div>
              
              {/* Enhanced Profile */}
              <div className="flex items-center space-x-3 bg-white rounded-lg p-2 shadow-sm border">
                <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                  {user.first_name?.[0]}{user.last_name?.[0]}
                </div>
                <div className="text-left">
                  <p className="text-sm font-medium text-gray-900">
                    {user.first_name} {user.last_name}
                  </p>
                  <p className="text-xs text-gray-500">
                    {user.email}
                  </p>
                </div>
              </div>
            </div>
          </div>
          
          <p className="text-gray-600 bg-blue-50 p-3 rounded-lg border-l-4 border-blue-400">
            {getUserRoleUI(user.roles?.[0] || "individual")}
          </p>
        </div>

        {/* Enhanced Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    Total Projects
                  </p>
                  <p className="text-2xl font-bold text-gray-900">12</p>
                  <p className="text-xs text-green-600 mt-1">↑ 2 this month</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-lg">
                  <FolderOpen className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    Active Budget
                  </p>
                  <p className="text-2xl font-bold text-gray-900">$2.4M</p>
                  <p className="text-xs text-blue-600 mt-1">78% utilized</p>
                </div>
                <div className="p-3 bg-green-100 rounded-lg">
                  <DollarSign className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    Pending Approvals
                  </p>
                  <p className="text-2xl font-bold text-gray-900">3</p>
                  <p className="text-xs text-orange-600 mt-1">Avg 2.5 days</p>
                </div>
                <div className="p-3 bg-orange-100 rounded-lg">
                  <TrendingUp className="h-6 w-6 text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    Team Members
                  </p>
                  <p className="text-2xl font-bold text-gray-900">8</p>
                  <p className="text-xs text-purple-600 mt-1">5 active today</p>
                </div>
                <div className="p-3 bg-purple-100 rounded-lg">
                  <Users className="h-6 w-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Improved Getting Started with StepSequence */}
        <div className="bg-white rounded-lg p-6 shadow-sm border mb-8">
          <StepSequence
            title="Getting Started"
            description="Complete these steps to set up your CapEx workflow. Each step builds on the previous one."
            steps={workflowSteps}
            showConnectors
          />
        </div>

        {/* Enhanced Recent Activity */}
        <div className="bg-white rounded-lg p-6 shadow-sm border mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">
              Recent Activity
            </h2>
            <Button variant="outline" size="sm">
              View All
            </Button>
          </div>
          
          <div className="space-y-3">
            {recentActivities.map((activity) => (
              <ActivityItem
                key={activity.id}
                status={activity.status}
                title={activity.title}
                timestamp={activity.timestamp}
                details={activity.details}
                statusIcon={activity.statusIcon}
                onClick={() => console.log(`Clicked activity: ${activity.id}`)}
              />
            ))}
          </div>
        </div>

        {/* Enhanced Project Landscape */}
        <div className="bg-white rounded-lg p-6 shadow-sm border">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                Project Landscape
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                Budget vs Utilization overview across all active projects
              </p>
            </div>
            <Button variant="outline" size="sm">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Export Data
            </Button>
          </div>
          
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-lg p-8 text-center border border-gray-100">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <BarChart className="w-8 h-8 text-blue-600" />
            </div>
            <p className="text-lg font-semibold text-gray-900 mb-2">
              Interactive Budget Visualization
            </p>
            <p className="text-sm text-gray-600 mb-4">
              Bubble chart showing budget allocation vs utilization rates
            </p>
            <Button>
              Launch Visualization
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}