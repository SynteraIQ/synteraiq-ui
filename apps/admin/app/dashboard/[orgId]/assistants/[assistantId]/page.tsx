"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@ui/card";
import { Button } from "@ui/button";
import { Bot, ArrowLeft, Settings, Users, Edit, Play, Pause, Activity, MessageSquare, BarChart3 } from "lucide-react";
import { useOrgAssistant } from "../../../../context/OrgAssistantContext";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function AssistantDetailDashboard() {
  const { orgId, assistantId } = useParams();
  const router = useRouter();
  const { organizations, assistants } = useOrgAssistant();
  const [currentOrg, setCurrentOrg] = useState<any>(null);
  const [currentAssistant, setCurrentAssistant] = useState<any>(null);

  useEffect(() => {
    const org = organizations.find(o => o.id === orgId);
    const assistant = assistants.find(a => a.id === assistantId && a.orgId === orgId);
    setCurrentOrg(org);
    setCurrentAssistant(assistant);
  }, [orgId, assistantId, organizations, assistants]);

  if (!currentOrg || !currentAssistant) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Bot className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Assistant Not Found</h2>
          <p className="text-gray-600 mb-4">The requested assistant could not be found.</p>
          <Button onClick={() => router.push(`/dashboard/${orgId}/assistants`)}>
            Back to Assistants
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 relative">
      {/* Header */}
      <div className="max-w-6xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => router.push(`/dashboard/${orgId}/assistants`)}
              className="p-2"
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <Bot className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{currentAssistant.name}</h1>
              <p className="text-gray-600">{currentOrg.name} • {currentAssistant.role}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline">
              <Edit className="w-4 h-4 mr-2" />
              Edit
            </Button>
            <Button className="bg-purple-600 hover:bg-purple-700">
              <Users className="w-4 h-4 mr-2" />
              Manage Users
            </Button>
          </div>
        </div>

        {/* Status Banner */}
        <div className={`mb-6 p-4 rounded-lg ${
          currentAssistant.status === 'Active' 
            ? 'bg-green-50 border border-green-200' 
            : 'bg-gray-50 border border-gray-200'
        }`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`w-3 h-3 rounded-full ${
                currentAssistant.status === 'Active' ? 'bg-green-500' : 'bg-gray-400'
              }`} />
              <span className={`font-medium ${
                currentAssistant.status === 'Active' ? 'text-green-800' : 'text-gray-800'
              }`}>
                Status: {currentAssistant.status}
              </span>
            </div>
            <Button variant="outline" size="sm">
              {currentAssistant.status === 'Active' ? (
                <>
                  <Pause className="w-4 h-4 mr-2" />
                  Pause
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 mr-2" />
                  Activate
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-white border border-gray-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Total Users</CardTitle>
              <Users className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">12</div>
              <p className="text-xs text-gray-500">assigned users</p>
            </CardContent>
          </Card>

          <Card className="bg-white border border-gray-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Active Sessions</CardTitle>
              <Activity className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">8</div>
              <p className="text-xs text-gray-500">current sessions</p>
            </CardContent>
          </Card>

          <Card className="bg-white border border-gray-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Messages Today</CardTitle>
              <MessageSquare className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-600">156</div>
              <p className="text-xs text-gray-500">+12% from yesterday</p>
            </CardContent>
          </Card>

          <Card className="bg-white border border-gray-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Performance</CardTitle>
              <BarChart3 className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">94%</div>
              <p className="text-xs text-gray-500">accuracy rate</p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="bg-white border border-gray-200 hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => router.push(`/dashboard/${orgId}/assistants/${assistantId}/users`)}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-blue-700">
                <Users className="w-5 h-5" />
                Manage Users
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">
                Assign users to this assistant, manage permissions, and monitor user activity.
                Currently {12} users are assigned to {currentAssistant.name}.
              </p>
              <div className="flex items-center text-blue-600 font-medium">
                View Users <ArrowLeft className="w-4 h-4 ml-2 rotate-180" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border border-gray-200 hover:shadow-lg transition-shadow cursor-pointer">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-purple-700">
                <Settings className="w-5 h-5" />
                Configuration
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">
                Configure assistant settings, prompts, and behavior. Customize responses
                and define role-specific capabilities.
              </p>
              <div className="flex items-center text-purple-600 font-medium">
                Configure <ArrowLeft className="w-4 h-4 ml-2 rotate-180" />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
} 