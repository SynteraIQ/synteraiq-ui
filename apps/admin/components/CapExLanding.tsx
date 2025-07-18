import { Button } from "@ui/button";
import { Card, CardContent } from "@ui/card";
import { CheckCircle, Lock, Upload, FolderOpen, BarChart } from "lucide-react";
import { type UserInfo } from "../lib/auth-service";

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
      return "Welcome to SynteraIQ. Please select a valid role.";
  }
}

export default function CapExLanding({ user }: CapExLandingProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header Section */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-sm border border-white/20">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-blue-600 bg-clip-text text-transparent">
            Welcome back, {user.first_name}
          </h1>
          <p className="text-gray-600 mt-2">
            You're using SynteraIQ as a <strong className="text-blue-600">
              {user.roles?.[0]?.charAt(0).toUpperCase() + user.roles?.[0]?.slice(1) || 'Individual'} User
            </strong>.{" "}
            {getUserRoleUI(user.roles?.[0] || 'individual')}
          </p>
        </div>

        {/* Getting Started Stepper */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-sm border border-white/20">
          <h2 className="text-xl font-semibold mb-6 text-gray-800">Getting Started</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Step 1 - Active */}
            <div className="relative group">
              <Card className="h-full border-2 border-blue-500 bg-gradient-to-br from-blue-50 to-blue-100/50 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
                <CardContent className="p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="p-2 bg-blue-500 rounded-lg">
                      <Upload className="w-5 h-5 text-white" />
                    </div>
                    <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                      1
                    </div>
                  </div>
                  <h3 className="font-semibold text-gray-800 text-lg">Upload AOP</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    Upload your Approved Project List to initialize budget lines.
                  </p>
                  <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2">
                    Upload AOP
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Step 2 - Disabled */}
            <div className="relative group">
              <Card className="h-full border border-gray-200 bg-gray-50/50 opacity-70 shadow-md">
                <CardContent className="p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="p-2 bg-gray-400 rounded-lg">
                      <FolderOpen className="w-5 h-5 text-white" />
                    </div>
                    <div className="w-6 h-6 bg-gray-400 rounded-full flex items-center justify-center text-white text-xs font-bold">
                      2
                    </div>
                  </div>
                  <h3 className="font-semibold text-gray-600 text-lg">Create Project</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">
                    Start a CapEx request from your uploaded AOP data.
                  </p>
                  <Button variant="outline" disabled className="w-full text-gray-400 border-gray-300">
                    Create Project
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Step 3 - Disabled */}
            <div className="relative group">
              <Card className="h-full border border-gray-200 bg-gray-50/50 opacity-50 shadow-md">
                <CardContent className="p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="p-2 bg-gray-400 rounded-lg">
                      <BarChart className="w-5 h-5 text-white" />
                    </div>
                    <div className="w-6 h-6 bg-gray-400 rounded-full flex items-center justify-center text-white text-xs font-bold">
                      3
                    </div>
                  </div>
                  <h3 className="font-semibold text-gray-600 text-lg">Track Approvals</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">
                    Monitor project status and approval SLAs.
                  </p>
                  <Button variant="outline" disabled className="w-full text-gray-400 border-gray-300">
                    Go to Projects
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>

        {/* Project Landscape */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-sm border border-white/20">
          <h2 className="text-xl font-semibold mb-4 text-gray-800">Project Landscape</h2>
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl p-8 text-center border border-gray-100">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <BarChart className="w-8 h-8 text-blue-600" />
            </div>
            <p className="text-gray-600 font-medium">Project Landscape Chart</p>
            <p className="text-sm text-gray-500 mt-1">Bubble chart for Budget vs Utilization</p>
          </div>
        </div>
      </div>
    </div>
  );
} 