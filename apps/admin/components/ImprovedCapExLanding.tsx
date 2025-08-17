import { Button, ActionSuggestions } from "@synteraiq/design-system";
import { Card, CardContent } from "@synteraiq/design-system";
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
      return "Follow the steps below to get started.";
  }
}

export default function ImprovedCapExLanding({ user }: ImprovedCapExLandingProps) {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Enhanced Header */}
        <div className="mb-12 text-center">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-blue-800 bg-clip-text text-transparent mb-3">
            Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}, {user.first_name}
          </h1>
          <p className="text-lg text-gray-700 max-w-2xl mx-auto leading-relaxed">
            Let's get your CapEx proposals moving - {getUserRoleUI(user.roles?.[0] || "individual")}
          </p>
        </div>

        {/* Enhanced Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 group">
            <CardContent className="p-8">
              <div className="flex items-center space-x-4 mb-6">
                <div className="p-4 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg group-hover:shadow-blue-500/25 transition-shadow duration-300">
                  <Upload className="h-7 w-7 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">Upload AOP</h3>
                  <p className="text-sm text-gray-600">Start your workflow</p>
                </div>
              </div>
              <Button 
                className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-lg hover:shadow-xl transition-all duration-300" 
                onClick={() => router.push('/upload-aop')}
              >
                Upload Now
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 group">
            <CardContent className="p-8">
              <div className="flex items-center space-x-4 mb-6">
                <div className="p-4 bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg group-hover:shadow-green-500/25 transition-shadow duration-300">
                  <Plus className="h-7 w-7 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">CapEx Proposal</h3>
                  <p className="text-sm text-gray-600">Create CapEx Proposal</p>
                </div>
              </div>
              <Button 
                className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white shadow-lg hover:shadow-xl transition-all duration-300" 
                onClick={() => router.push('/capex-proposal')}
              >
                Create Project
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 group">
            <CardContent className="p-8">
              <div className="flex items-center space-x-4 mb-6">
                <div className="p-4 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl shadow-lg group-hover:shadow-orange-500/25 transition-shadow duration-300">
                  <FolderOpen className="h-7 w-7 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">Approvals</h3>
                  <p className="text-sm text-gray-600">Track approvals</p>
                </div>
              </div>
              <Button 
                className="w-full bg-gradient-to-r from-orange-600 to-orange-700 hover:from-orange-700 hover:to-orange-800 text-white shadow-lg hover:shadow-xl transition-all duration-300"
                onClick={() => router.push('/approvals')}
              >
                View Approvals
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Quick Chat-Style Suggestions */}
        <div className="mt-8">
          <ActionSuggestions 
            title="Quick actions:"
            suggestions={[
              {
                id: 'smart-proposal',
                label: 'Create CapEx proposal with AI',
                icon: '🤖',
                action: () => router.push('/finance/capex/proposal'),
                variant: 'primary'
              },
              {
                id: 'upload-docs',
                label: 'Upload AOP documents',
                icon: '📄',
                action: () => router.push('/upload-aop'),
                variant: 'default'
              },
              {
                id: 'pending-approvals',
                label: 'Check pending approvals',
                icon: '⏳',
                action: () => router.push('/approvals'),
                variant: 'default'
              },
              {
                id: 'view-projects',
                label: 'View all projects',
                icon: '📊',
                action: () => router.push('/projects'),
                variant: 'default'
              },
              {
                id: 'analytics',
                label: 'Analytics dashboard',
                icon: '📈',
                action: () => router.push('/analytics'),
                variant: 'secondary'
              },
              {
                id: 'chat-help',
                label: 'Get help from AI assistant',
                icon: '💬',
                action: () => router.push('/chat'),
                variant: 'secondary'
              }
            ]}
            className="max-w-4xl mx-auto"
          />
        </div>
      </div>
    </div>
  );
}