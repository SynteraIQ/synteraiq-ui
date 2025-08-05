"use client";

import { useState, useEffect } from "react";
import { Button } from "@synteraiq/design-system";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@synteraiq/design-system";
import {
  Users,
  Building,
  Globe,
  Plus,
  Settings,
  BarChart3,
  FileText,
  MessageSquare,
} from "lucide-react";
import { authService, UserTier, type UserInfo } from "../lib/auth-service";

interface TierDashboardProps {
  user: UserInfo;
}

export default function TierDashboard({ user }: TierDashboardProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleLogout = async () => {
    setIsLoading(true);
    try {
      await authService.logout();
      window.location.href = "/auth/signin";
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const renderTier0Dashboard = () => (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-2 bg-blue-100 rounded-lg">
            <Users className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Welcome, {user.first_name}!
            </h1>
            <p className="text-gray-600">
              You're using Beezops as an{" "}
              <strong>
                Individual User responsible for managing CapEx workflows
              </strong>
            </p>
          </div>
        </div>
        <p className="text-sm text-gray-600 mb-4">
          Get started with your personal AI assistant for CapEx management and
          analysis.
        </p>
        <Button className="bg-blue-600 hover:bg-blue-700">
          <Plus className="h-4 w-4 mr-2" />
          Upload AOP & Start Your Workflow
        </Button>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <CardHeader className="pb-3">
            <div className="flex items-center space-x-2">
              <MessageSquare className="h-5 w-5 text-blue-600" />
              <CardTitle className="text-lg">AI Assistant</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <CardDescription>
              Get help drafting justifications, resolving comments, and
              understanding approval flow.
            </CardDescription>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <CardHeader className="pb-3">
            <div className="flex items-center space-x-2">
              <FileText className="h-5 w-5 text-green-600" />
              <CardTitle className="text-lg">Projects</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <CardDescription>
              Upload new projects, track approvals, and manage budgets from your
              uploaded AOP.
            </CardDescription>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <CardHeader className="pb-3">
            <div className="flex items-center space-x-2">
              <BarChart3 className="h-5 w-5 text-purple-600" />
              <CardTitle className="text-lg">Analytics</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <CardDescription>
              Monitor budget utilization, approval SLAs, and pending actions
              across all your projects.
            </CardDescription>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>
            Your latest CapEx activities and updates
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <div className="flex-1">
                <p className="text-sm font-medium">Welcome to Beezops</p>
                <p className="text-xs text-gray-500">Just now</p>
              </div>
            </div>
            <div className="text-center py-8 text-gray-500">
              <p>No recent activity yet</p>
              <p className="text-sm">
                Start using the platform to see your activity here
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderTier1Dashboard = () => (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-2 bg-blue-100 rounded-lg">
            <Users className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Team Dashboard</h1>
            <p className="text-gray-600">
              Collaborate with your team on CapEx projects
            </p>
          </div>
        </div>
        <p className="text-sm text-gray-600 mb-4">
          Invite teammates, share projects, and work together on CapEx
          management.
        </p>
        <div className="flex space-x-3">
          <Button className="bg-blue-600 hover:bg-blue-700">
            <Plus className="h-4 w-4 mr-2" />
            Invite Teammates
          </Button>
          <Button variant="outline">
            <Settings className="h-4 w-4 mr-2" />
            Team Settings
          </Button>
        </div>
      </div>

      {/* Team Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">
              Team Members
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">1</div>
            <p className="text-xs text-gray-500">You + 0 invited</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">
              Active Projects
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">0</div>
            <p className="text-xs text-gray-500">No projects yet</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">
              This Month
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">$0</div>
            <p className="text-xs text-gray-500">Total CapEx</p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <CardHeader className="pb-3">
            <div className="flex items-center space-x-2">
              <Users className="h-5 w-5 text-blue-600" />
              <CardTitle className="text-lg">Team</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <CardDescription>
              Manage team members and permissions
            </CardDescription>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <CardHeader className="pb-3">
            <div className="flex items-center space-x-2">
              <FileText className="h-5 w-5 text-green-600" />
              <CardTitle className="text-lg">Projects</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <CardDescription>Create and manage team projects</CardDescription>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <CardHeader className="pb-3">
            <div className="flex items-center space-x-2">
              <MessageSquare className="h-5 w-5 text-purple-600" />
              <CardTitle className="text-lg">Collaboration</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <CardDescription>Team chat and discussions</CardDescription>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <CardHeader className="pb-3">
            <div className="flex items-center space-x-2">
              <BarChart3 className="h-5 w-5 text-orange-600" />
              <CardTitle className="text-lg">Analytics</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <CardDescription>Team performance insights</CardDescription>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const renderTier2Dashboard = () => (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-2 bg-green-100 rounded-lg">
            <Building className="h-6 w-6 text-green-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Enterprise Dashboard
            </h1>
            <p className="text-gray-600">
              {user.account_slug} • {user.organization_slug}
            </p>
          </div>
        </div>
        <p className="text-sm text-gray-600 mb-4">
          Manage your enterprise CapEx operations across multiple organizations.
        </p>
        <div className="flex space-x-3">
          <Button className="bg-green-600 hover:bg-green-700">
            <Plus className="h-4 w-4 mr-2" />
            New Organization
          </Button>
          <Button variant="outline">
            <Settings className="h-4 w-4 mr-2" />
            Account Settings
          </Button>
        </div>
      </div>

      {/* Enterprise Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">
              Organizations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">1</div>
            <p className="text-xs text-gray-500">Active orgs</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">
              Users
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">1</div>
            <p className="text-xs text-gray-500">Total users</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">
              Projects
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">0</div>
            <p className="text-xs text-gray-500">Active projects</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">
              This Quarter
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">$0</div>
            <p className="text-xs text-gray-500">Total CapEx</p>
          </CardContent>
        </Card>
      </div>

      {/* Enterprise Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <CardHeader className="pb-3">
            <div className="flex items-center space-x-2">
              <Building className="h-5 w-5 text-green-600" />
              <CardTitle className="text-lg">Organizations</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <CardDescription>
              Manage multiple organizations and regions
            </CardDescription>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <CardHeader className="pb-3">
            <div className="flex items-center space-x-2">
              <Users className="h-5 w-5 text-blue-600" />
              <CardTitle className="text-lg">User Management</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <CardDescription>
              Manage users, roles, and permissions
            </CardDescription>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <CardHeader className="pb-3">
            <div className="flex items-center space-x-2">
              <Globe className="h-5 w-5 text-purple-600" />
              <CardTitle className="text-lg">Regions</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <CardDescription>Manage regional configurations</CardDescription>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <CardHeader className="pb-3">
            <div className="flex items-center space-x-2">
              <BarChart3 className="h-5 w-5 text-orange-600" />
              <CardTitle className="text-lg">Enterprise Analytics</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <CardDescription>Cross-organization insights</CardDescription>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <CardHeader className="pb-3">
            <div className="flex items-center space-x-2">
              <FileText className="h-5 w-5 text-indigo-600" />
              <CardTitle className="text-lg">Compliance</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <CardDescription>
              Regulatory compliance and reporting
            </CardDescription>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <CardHeader className="pb-3">
            <div className="flex items-center space-x-2">
              <Settings className="h-5 w-5 text-gray-600" />
              <CardTitle className="text-lg">Settings</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <CardDescription>Account and security settings</CardDescription>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const renderDashboard = () => {
    switch (user.tier) {
      case UserTier.TIER_0:
        return renderTier0Dashboard();
      case UserTier.TIER_1:
        return renderTier1Dashboard();
      case UserTier.TIER_2:
        return renderTier2Dashboard();
      default:
        return renderTier0Dashboard();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <span className="text-xl font-bold text-gray-900">synter</span>
                <span className="text-xl font-bold text-blue-600">ai</span>
                <span className="text-xl font-bold text-gray-900">q</span>
              </div>
              <div className="text-sm text-gray-500">
                {user.tier === UserTier.TIER_0 && "Individual"}
                {user.tier === UserTier.TIER_1 && "Team"}
                {user.tier === UserTier.TIER_2 && "Enterprise"}
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-700">
                {user.first_name} {user.last_name}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                disabled={isLoading}
              >
                {isLoading ? "Signing out..." : "Sign out"}
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {renderDashboard()}
      </main>
    </div>
  );
}
