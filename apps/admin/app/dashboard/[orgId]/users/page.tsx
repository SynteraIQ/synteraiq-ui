"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@ui/card";
import { Button } from "@ui/button";
import { Users, Plus, Settings, ArrowLeft, MoreHorizontal, UserPlus, Shield, Mail, Phone } from "lucide-react";
import { useOrgAssistant } from "../../../context/OrgAssistantContext";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

// Mock user data
const mockUsers = [
  { id: '1', name: 'John Doe', email: 'john.doe@gmr.com', role: 'Admin', status: 'Active', department: 'IT', lastActive: '2 hours ago' },
  { id: '2', name: 'Jane Smith', email: 'jane.smith@gmr.com', role: 'User', status: 'Active', department: 'Finance', lastActive: '1 day ago' },
  { id: '3', name: 'Mike Johnson', email: 'mike.johnson@gmr.com', role: 'Manager', status: 'Active', department: 'Operations', lastActive: '3 hours ago' },
  { id: '4', name: 'Sarah Wilson', email: 'sarah.wilson@gmr.com', role: 'User', status: 'Inactive', department: 'HR', lastActive: '1 week ago' },
  { id: '5', name: 'David Brown', email: 'david.brown@gmr.com', role: 'User', status: 'Active', department: 'Marketing', lastActive: '5 hours ago' },
];

export default function UsersDashboard() {
  const { orgId } = useParams();
  const router = useRouter();
  const { organizations } = useOrgAssistant();
  const [currentOrg, setCurrentOrg] = useState<any>(null);

  useEffect(() => {
    const org = organizations.find(o => o.id === orgId);
    setCurrentOrg(org);
  }, [orgId, organizations]);

  if (!currentOrg) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Organization Not Found</h2>
          <p className="text-gray-600 mb-4">The requested organization could not be found.</p>
          <Button onClick={() => router.push('/dashboard')}>
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  const activeUsers = mockUsers.filter(u => u.status === 'Active').length;
  const totalUsers = mockUsers.length;

  return (
    <div className="min-h-screen bg-gray-50 relative">
      {/* Header */}
      <div className="max-w-6xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => router.push(`/dashboard/${orgId}`)}
              className="p-2"
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <Users className="w-8 h-8 text-green-600" />
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Users</h1>
              <p className="text-gray-600">{currentOrg.name} • {totalUsers} users</p>
            </div>
          </div>
          <Button className="bg-green-600 hover:bg-green-700">
            <UserPlus className="w-4 h-4 mr-2" />
            Invite User
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-white border border-gray-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Total Users</CardTitle>
              <Users className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{totalUsers}</div>
            </CardContent>
          </Card>

          <Card className="bg-white border border-gray-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Active</CardTitle>
              <Shield className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{activeUsers}</div>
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
              <Settings className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-600">5</div>
            </CardContent>
          </Card>
        </div>

        {/* Users List */}
        <Card className="bg-white border border-gray-200">
          <CardHeader>
            <CardTitle className="text-xl font-semibold text-gray-900">All Users</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {mockUsers.map((user) => (
                <div key={user.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                      <Users className="w-6 h-6 text-green-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{user.name}</h3>
                      <p className="text-sm text-gray-600">{user.email}</p>
                      <p className="text-xs text-gray-500">{user.department} • {user.role}</p>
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
                        <Settings className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm" className="p-2">
                        <MoreHorizontal className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
} 