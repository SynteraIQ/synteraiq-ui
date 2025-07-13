"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../../../lib/auth-context";
import { Card, CardContent, CardHeader, CardTitle } from "../../../../packages/ui-kit/components/card";
import { Badge } from "../../../../packages/ui-kit/components/badge";
import { Button } from "../../../../packages/ui-kit/components/button";
import { 
  User, 
  Building, 
  Shield, 
  BarChart3, 
  FolderOpen, 
  Settings,
  ArrowRight,
  Users,
  Activity
} from 'lucide-react';
import Link from 'next/link';

export default function DashboardPage() {
  const router = useRouter();
  const { user, account, organization, roles, isAuthenticated, isLoading } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) {
        // No authentication, redirect to signin
        window.location.href = "/auth/signin";
        return;
      }

      // User is authenticated, show dashboard
      setLoading(false);
    }
  }, [isAuthenticated, isLoading]);

  const getRoleDisplayName = (role: string) => {
    const roleMap: Record<string, string> = {
      'super_admin': 'Super Administrator',
      'organization_admin': 'Organization Administrator',
      'capex_admin': 'CapEx Administrator',
      'user': 'User',
      'viewer': 'Viewer'
    };
    return roleMap[role] || role;
  };

  const getQuickActions = () => {
    const actions = [
      {
        title: 'Projects',
        description: 'Manage your projects',
        icon: FolderOpen,
        href: '/projects',
        color: 'bg-blue-500'
      },
      {
        title: 'Analytics',
        description: 'View analytics and reports',
        icon: BarChart3,
        href: '/analytics',
        color: 'bg-green-500'
      },
      {
        title: 'Workflows',
        description: 'Manage approval workflows',
        icon: Activity,
        href: '/workflows',
        color: 'bg-purple-500'
      }
    ];

    // Add role-specific actions
    if (roles.includes('organization_admin') || roles.includes('super_admin')) {
      actions.push({
        title: 'Admin Panel',
        description: 'System administration',
        icon: Settings,
        href: '/admin/schemas',
        color: 'bg-red-500'
      });
    }

    if (roles.includes('capex_admin')) {
      actions.push({
        title: 'CapEx Management',
        description: 'Capital expenditure management',
        icon: Building,
        href: '/capex',
        color: 'bg-orange-500'
      });
    }

    return actions;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-600 mb-4">
            <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <p className="text-gray-600 mb-4">{error}</p>
          <button 
            onClick={() => window.location.href = "/auth/signin"}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            Sign In Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-1">
            Welcome back, {user?.first_name} {user?.last_name}
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="text-sm">
            {account?.name}
          </Badge>
          {organization && (
            <Badge variant="secondary" className="text-sm">
              {organization.name}
            </Badge>
          )}
        </div>
      </div>

      {/* User Context Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* User Info */}
        <Card>
          <CardHeader className="flex flex-row items-center space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">User Information</CardTitle>
            <User className="ml-auto h-4 w-4 text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Name:</span>
                <span className="text-sm font-medium">{user?.first_name} {user?.last_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Email:</span>
                <span className="text-sm font-medium">{user?.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Status:</span>
                <Badge variant={user?.is_active ? "default" : "secondary"} className="text-xs">
                  {user?.is_active ? 'Active' : 'Inactive'}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Account Info */}
        <Card>
          <CardHeader className="flex flex-row items-center space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Account</CardTitle>
            <Building className="ml-auto h-4 w-4 text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Name:</span>
                <span className="text-sm font-medium">{account?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Slug:</span>
                <span className="text-sm font-medium">{account?.slug}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Status:</span>
                <Badge variant={account?.status === 'active' ? "default" : "secondary"} className="text-xs">
                  {account?.status}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Organization Info */}
        <Card>
          <CardHeader className="flex flex-row items-center space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Organization</CardTitle>
            <Users className="ml-auto h-4 w-4 text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Name:</span>
                <span className="text-sm font-medium">{organization?.name || 'N/A'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Slug:</span>
                <span className="text-sm font-medium">{organization?.slug || 'N/A'}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Roles */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Shield className="mr-2 h-5 w-5" />
            Your Roles & Permissions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {roles.length > 0 ? (
              roles.map((role) => (
                <Badge key={role} variant="outline" className="text-sm">
                  {getRoleDisplayName(role)}
                </Badge>
              ))
            ) : (
              <p className="text-gray-500 text-sm">No specific roles assigned</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {getQuickActions().map((action) => (
              <Link key={action.title} href={action.href}>
                <Card className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-3">
                      <div className={`p-2 rounded-lg ${action.color}`}>
                        <action.icon className="h-5 w-5 text-white" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-900">{action.title}</h3>
                        <p className="text-sm text-gray-600">{action.description}</p>
                      </div>
                      <ArrowRight className="h-4 w-4 text-gray-400" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
} 