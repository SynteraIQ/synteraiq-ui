"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@ui/card";
import { Button } from "@ui/button";
import { Bot, Users, Building2, ArrowRight, Sparkles } from "lucide-react";
import { useOrgAssistant } from "../../context/OrgAssistantContext";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function OrganizationDashboard() {
  const { orgId } = useParams();
  const router = useRouter();
  const { organizations, selectedOrgId, assistants } = useOrgAssistant();
  const [currentOrg, setCurrentOrg] = useState<any>(null);

  useEffect(() => {
    const org = organizations.find(o => o.id === orgId);
    setCurrentOrg(org);
  }, [orgId, organizations]);

  if (!currentOrg) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Building2 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Organization Not Found</h2>
          <p className="text-gray-600 mb-4">The requested organization could not be found.</p>
          <Button onClick={() => router.push('/dashboard')}>
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  // Filter assistants for this organization
  const orgAssistants = assistants.filter(a => a.orgId === orgId);
  const activeAssistants = orgAssistants.filter(a => a.status === 'Active').length;
  const totalUsers = Math.floor(Math.random() * 20) + 5; // Mock data

  return (
    <div className="min-h-screen bg-gray-50 relative">
      {/* Header */}
      <div className="max-w-6xl mx-auto px-4 py-6">
        <div className="flex items-center gap-3 mb-6">
          <Building2 className="w-8 h-8 text-blue-600" />
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{currentOrg.name}</h1>
            <p className="text-gray-600">Organization Dashboard</p>
          </div>
        </div>

        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-white border border-gray-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Active Assistants</CardTitle>
              <Bot className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-600">{activeAssistants}</div>
              <p className="text-xs text-gray-500">out of {orgAssistants.length} total</p>
            </CardContent>
          </Card>

          <Card className="bg-white border border-gray-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Total Users</CardTitle>
              <Users className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{totalUsers}</div>
              <p className="text-xs text-gray-500">active members</p>
            </CardContent>
          </Card>

          <Card className="bg-white border border-gray-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Organization Status</CardTitle>
              <Sparkles className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">Active</div>
              <p className="text-xs text-gray-500">fully operational</p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="bg-white border border-gray-200 hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => router.push(`/dashboard/${orgId}/assistants`)}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-purple-700">
                <Bot className="w-5 h-5" />
                Manage Assistants
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">
                Configure and manage AI assistants for {currentOrg.name}. Create new assistants, 
                modify existing ones, and monitor their performance.
              </p>
              <div className="flex items-center text-purple-600 font-medium">
                View Assistants <ArrowRight className="w-4 h-4 ml-2" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border border-gray-200 hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => router.push(`/dashboard/${orgId}/users`)}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-green-700">
                <Users className="w-5 h-5" />
                Manage Users
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">
                Manage user accounts, permissions, and roles within {currentOrg.name}. 
                Invite new users and configure access controls.
              </p>
              <div className="flex items-center text-green-600 font-medium">
                View Users <ArrowRight className="w-4 h-4 ml-2" />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
} 