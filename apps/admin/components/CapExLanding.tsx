import { Button } from "@ui/button";
import { Card, CardContent } from "@ui/card";
import {
  CheckCircle,
  Lock,
  Upload,
  FolderOpen,
  BarChart,
  Plus,
  TrendingUp,
  Users,
  DollarSign,
} from "lucide-react";
import { type UserInfo } from "../lib/auth-service";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface CapExLandingProps {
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

export default function CapExLanding({ user }: CapExLandingProps) {
  const router = useRouter();
  const [isUploading, setIsUploading] = useState(false);

  const handleUploadAOP = () => {
    setIsUploading(true);
    // Simulate a brief loading state
    setTimeout(() => {
      setIsUploading(false);
      router.push("/upload-aop");
    }, 500);
  };

  const handleCreateProject = () => {
    router.push("/capex-proposal");
  };

  const handleGoToProjects = () => {
    router.push("/projects");
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="mb-4">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Welcome back, {user.first_name}
          </h1>
          <p className="text-sm text-gray-600">
            You're using Beezops as a{" "}
            <strong className="text-blue-600">
              {user.roles?.[0]?.charAt(0).toUpperCase() +
                user.roles?.[0]?.slice(1) || "Individual"}{" "}
              User
            </strong>
            . {getUserRoleUI(user.roles?.[0] || "individual")}
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card className="bg-white border border-gray-200 shadow-sm">
            <CardContent className="p-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-gray-600">
                    Total Projects
                  </p>
                  <p className="text-lg font-bold text-gray-900">12</p>
                </div>
                <div className="p-2 bg-blue-100 rounded-lg">
                  <FolderOpen className="h-4 w-4 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border border-gray-200 shadow-sm">
            <CardContent className="p-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-gray-600">
                    Active Budget
                  </p>
                  <p className="text-lg font-bold text-gray-900">$2.4M</p>
                </div>
                <div className="p-2 bg-green-100 rounded-lg">
                  <DollarSign className="h-4 w-4 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border border-gray-200 shadow-sm">
            <CardContent className="p-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-gray-600">
                    Pending Approvals
                  </p>
                  <p className="text-lg font-bold text-gray-900">3</p>
                </div>
                <div className="p-2 bg-orange-100 rounded-lg">
                  <TrendingUp className="h-4 w-4 text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border border-gray-200 shadow-sm">
            <CardContent className="p-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-gray-600">
                    Team Members
                  </p>
                  <p className="text-lg font-bold text-gray-900">8</p>
                </div>
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Users className="h-4 w-4 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Getting Started Stepper */}
        <div className="bg-white rounded-lg p-3 shadow-sm border mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-3">
            Getting Started
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* Step 1 - Active */}
            <div className="relative group">
              <Card className="h-full border-2 border-blue-500 bg-gradient-to-br from-blue-50 to-blue-100/50 shadow-sm hover:shadow-md transition-all duration-300">
                <CardContent className="p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="p-1.5 bg-blue-500 rounded-md">
                      <Upload className="w-3 h-3 text-white" />
                    </div>
                    <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                      1
                    </div>
                  </div>
                  <h3 className="font-semibold text-gray-800 text-xs">
                    Upload AOP
                  </h3>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    Upload your Approved Project List to initialize budget
                    lines.
                  </p>
                  <Button
                    onClick={handleUploadAOP}
                    disabled={isUploading}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium h-7 text-xs"
                  >
                    {isUploading ? (
                      <>
                        <div className="animate-spin rounded-full h-2.5 w-2.5 border-b-2 border-white mr-1"></div>
                        Uploading...
                      </>
                    ) : (
                      <>
                        <Upload className="w-2.5 h-2.5 mr-1" />
                        Upload AOP
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Step 2 - Active */}
            <div className="relative group">
              <Card className="h-full border-2 border-green-500 bg-gradient-to-br from-green-50 to-green-100/50 shadow-sm hover:shadow-md transition-all duration-300">
                <CardContent className="p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="p-1.5 bg-green-500 rounded-md">
                      <Plus className="w-3 h-3 text-white" />
                    </div>
                    <div className="w-4 h-4 bg-green-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                      2
                    </div>
                  </div>
                  <h3 className="font-semibold text-gray-800 text-xs">
                    Create Project
                  </h3>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    Start a CapEx request from your uploaded AOP data.
                  </p>
                  <Button
                    onClick={handleCreateProject}
                    className="w-full bg-green-600 hover:bg-green-700 text-white font-medium h-7 text-xs"
                  >
                    <Plus className="w-2.5 h-2.5 mr-1" />
                    Create Project
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Step 3 - Active */}
            <div className="relative group">
              <Card className="h-full border-2 border-purple-500 bg-gradient-to-br from-purple-50 to-purple-100/50 shadow-sm hover:shadow-md transition-all duration-300">
                <CardContent className="p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="p-1.5 bg-purple-500 rounded-md">
                      <BarChart className="w-3 h-3 text-white" />
                    </div>
                    <div className="w-4 h-4 bg-purple-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                      3
                    </div>
                  </div>
                  <h3 className="font-semibold text-gray-800 text-xs">
                    Track Approvals
                  </h3>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    Monitor project status and approval SLAs.
                  </p>
                  <Button
                    onClick={handleGoToProjects}
                    className="w-full bg-purple-600 hover:bg-purple-700 text-white font-medium h-7 text-xs"
                  >
                    <BarChart className="w-2.5 h-2.5 mr-1" />
                    Go to Projects
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-lg p-3 shadow-sm border mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Recent Activity
          </h2>
          <div className="space-y-3">
            <div className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">
                  AOP file uploaded successfully
                </p>
                <p className="text-xs text-gray-500">2 hours ago</p>
              </div>
              <CheckCircle className="w-4 h-4 text-green-500" />
            </div>
            <div className="flex items-center space-x-3 p-3 bg-orange-50 rounded-lg">
              <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">
                  New CapEx proposal submitted
                </p>
                <p className="text-xs text-gray-500">4 hours ago</p>
              </div>
              <div className="w-4 h-4 bg-orange-500 rounded-full"></div>
            </div>
            <div className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">
                  Project "Cloud Infrastructure" approved
                </p>
                <p className="text-xs text-gray-500">1 day ago</p>
              </div>
              <CheckCircle className="w-4 h-4 text-green-500" />
            </div>
          </div>
        </div>

        {/* Project Landscape */}
        <div className="bg-white rounded-lg p-3 shadow-sm border">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Project Landscape
          </h2>
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-lg p-6 text-center border border-gray-100">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <BarChart className="w-6 h-6 text-blue-600" />
            </div>
            <p className="text-sm text-gray-600 font-medium">
              Project Landscape Chart
            </p>
            <p className="text-xs text-gray-500 mt-1">
              Bubble chart for Budget vs Utilization
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
