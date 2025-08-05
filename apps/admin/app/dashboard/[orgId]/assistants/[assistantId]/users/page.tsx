"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@synteraiq/design-system";
import { Button } from "@synteraiq/design-system";
import { Users, ArrowLeft, UserPlus, Mail, Shield, MoreHorizontal, Check, X } from "lucide-react";
import { useOrgAssistant } from "../../../../../context/OrgAssistantContext";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

// Mock user data for this specific assistant
const mockAssistantUsers = [
  { id: '1', name: 'John Doe', email: 'john.doe@gmr.com', role: 'Admin', status: 'Active', department: 'IT', assignedDate: '2024-01-15', lastActive: '2 hours ago', permissions: ['read', 'write', 'admin'] },
  { id: '2', name: 'Jane Smith', email: 'jane.smith@gmr.com', role: 'User', status: 'Active', department: 'Finance', assignedDate: '2024-01-20', lastActive: '1 day ago', permissions: ['read', 'write'] },
  { id: '3', name: 'Mike Johnson', email: 'mike.johnson@gmr.com', role: 'Manager', status: 'Active', department: 'Operations', assignedDate: '2024-01-10', lastActive: '3 hours ago', permissions: ['read', 'write', 'approve'] },
  { id: '4', name: 'Sarah Wilson', email: 'sarah.wilson@gmr.com', role: 'User', status: 'Inactive', department: 'HR', assignedDate: '2024-01-05', lastActive: '1 week ago', permissions: ['read'] },
];

export default function AssistantUsersDashboard() {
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
          <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Assistant Not Found</h2>
          <p className="text-gray-600 mb-4">The requested assistant could not be found.</p>
          <Button onClick={() => router.push(`/dashboard/${orgId}/assistants`)}>
            Back to Assistants
          </Button>
        </div>
      </div>
    );
  }

  const activeUsers = mockAssistantUsers.filter(u => u.status === 'Active').length;
  const totalUsers = mockAssistantUsers.length;

  return (
    <div className="min-h-screen bg-gray-50 relative">
      {/* Header */}
      <div className="max-w-6xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => router.push(`/dashboard/${orgId}/assistants/${assistantId}`)}
              className="p-2"
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <Users className="w-8 h-8 text-blue-600" />
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Users</h1>
              <p className="text-gray-600">{currentAssistant.name} • {currentOrg.name} • {totalUsers} assigned users</p>
            </div>
          </div>
          <Button className="bg-blue-600 hover:bg-blue-700">
            <UserPlus className="w-4 h-4 mr-2" />
            Assign User
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-white border border-gray-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Total Assigned</CardTitle>
              <Users className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{totalUsers}</div>
            </CardContent>
          </Card>

          <Card className="bg-white border border-gray-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Active Users</CardTitle>
              <Shield className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{activeUsers}</div>
            </CardContent>
          </Card>

          <Card className="bg-white border border-gray-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Inactive</CardTitle>
              <Users className="h-4 w-4 text-gray-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-600">{totalUsers - activeUsers}</div>
            </CardContent>
          </Card>

          <Card className="bg-white border border-gray-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Departments</CardTitle>
              <Shield className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-600">4</div>
            </CardContent>
          </Card>
        </div>

        {/* Users List */}
        <Card className="bg-white border border-gray-200">
          <CardHeader>
            <CardTitle className="text-xl font-semibold text-gray-900">Assigned Users</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {mockAssistantUsers.map((user) => (
                <div key={user.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                      <Users className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{user.name}</h3>
                      <p className="text-sm text-gray-600">{user.email}</p>
                      <p className="text-xs text-gray-500">{user.department} • {user.role}</p>
                      <p className="text-xs text-gray-500">Assigned: {user.assignedDate}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      user.status === 'Active' 
                        ? 'bg-green-100 text-green-700' 
                        : 'bg-gray-100 text-gray-700'
                    }`}>
                      {user.status}
                    </span>
                    
                    <div className="text-right">
                      <p className="text-xs text-gray-500">Last active</p>
                      <p className="text-sm text-gray-900">{user.lastActive}</p>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="sm" className="p-2">
                        <Mail className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm" className="p-2">
                        <Shield className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm" className="p-2 text-red-600 hover:text-red-700">
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
              
              {mockAssistantUsers.length === 0 && (
                <div className="text-center py-12">
                  <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No Users Assigned</h3>
                  <p className="text-gray-600 mb-4">No users have been assigned to this assistant yet.</p>
                  <Button className="bg-blue-600 hover:bg-blue-700">
                    <UserPlus className="w-4 h-4 mr-2" />
                    Assign User
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
} 