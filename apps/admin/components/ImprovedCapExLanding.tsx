import { Button } from "@ui/button";
import { Card, CardContent } from "@ui/card";
import {
  Upload,
  FolderOpen,
  Plus,
} from "lucide-react";
import { type UserInfo } from "../lib/auth-service";
import { useRouter } from "next/navigation";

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

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Simple Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}, {user.first_name}
          </h1>
          <p className="text-gray-600">
            Ready to manage your CapEx proposals? {getUserRoleUI(user.roles?.[0] || "individual")}
          </p>
        </div>

        {/* Essential Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card className="bg-white border border-gray-200 shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-blue-100 rounded-lg">
                  <Upload className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Upload AOP</h3>
                  <p className="text-sm text-gray-600">Start your workflow</p>
                </div>
              </div>
              <Button 
                className="w-full mt-4" 
                onClick={() => router.push('/upload-aop')}
              >
                Upload Now
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-white border border-gray-200 shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-green-100 rounded-lg">
                  <Plus className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">New CapEx Proposal</h3>
                  <p className="text-sm text-gray-600">Create CaxpEx Proposal</p>
                </div>
              </div>
              <Button 
                className="w-full mt-4" 
                onClick={() => router.push('/capex-request')}
              >
                Create Project
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-white border border-gray-200 shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-orange-100 rounded-lg">
                  <FolderOpen className="h-6 w-6 text-orange-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Approvals</h3>
                  <p className="text-sm text-gray-600">Track approvals</p>
                </div>
              </div>
              <Button 
                className="w-full mt-4" 
                variant="outline"
                onClick={() => router.push('/approvals')}
              >
                View Approvals
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}