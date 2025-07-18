"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@ui/card";
import { Button } from "@ui/button";
import { Bot, Users, Building2, ArrowRight, Sparkles, MapPin } from "lucide-react";
import { useOrgAssistant } from "../../context/OrgAssistantContext";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Sidebar from "../../components/Sidebar";

export default function OrganizationDashboard() {
  const { orgId } = useParams();
  const router = useRouter();
  const { organizations, regions, selectedOrgId, assistants } = useOrgAssistant();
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

  // Filter regions and assistants for this organization
  const orgRegions = regions.filter(r => r.orgId === orgId);
  const orgAssistants = assistants.filter(a => {
    const assistantRegion = regions.find(r => r.id === a.regionId);
    return assistantRegion?.orgId === orgId;
  });
  const activeAssistants = orgAssistants.filter(a => a.status === 'Active').length;
  const totalUsers = Math.floor(Math.random() * 20) + 5; // Mock data

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar Navigation */}
      <Sidebar level="organization" orgId={orgId as string} />
      
      {/* Main Content */}
      <div className="flex-1">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="flex items-center gap-3 mb-6">
            <Building2 className="w-8 h-8 text-blue-600" />
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{currentOrg.name}</h1>
              <p className="text-gray-600">Organization Dashboard</p>
            </div>
          </div>

          {/* Overview Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card className="bg-white border border-gray-200">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Regions</CardTitle>
                <MapPin className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{orgRegions.length}</div>
                <p className="text-xs text-gray-500">geographic areas</p>
              </CardContent>
            </Card>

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
                <Users className="h-4 w-4 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">{totalUsers}</div>
                <p className="text-xs text-gray-500">active members</p>
              </CardContent>
            </Card>

            <Card className="bg-white border border-gray-200">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Organization Status</CardTitle>
                <Sparkles className="h-4 w-4 text-orange-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-orange-600">Active</div>
                <p className="text-xs text-gray-500">fully operational</p>
              </CardContent>
            </Card>
          </div>

          {/* Regions Grid */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Regions</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {orgRegions.map((region) => {
                const regionAssistants = assistants.filter(a => a.regionId === region.id);
                const activeRegionAssistants = regionAssistants.filter(a => a.status === 'Active').length;
                
                return (
                  <Card 
                    key={region.id} 
                    className="bg-white border border-gray-200 hover:shadow-lg transition-shadow cursor-pointer"
                    onClick={() => router.push(`/dashboard/${orgId}/regions/${region.id}`)}
                  >
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-green-700">
                        <MapPin className="w-5 h-5" />
                        {region.name}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600">Assistants:</span>
                          <span className="text-sm font-medium text-gray-900">
                            {activeRegionAssistants} active / {regionAssistants.length} total
                          </span>
                        </div>
                        <div className="flex items-center text-green-600 font-medium">
                          View Region <ArrowRight className="w-4 h-4 ml-2" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="bg-white border border-gray-200 hover:shadow-lg transition-shadow cursor-pointer"
                  onClick={() => router.push(`/dashboard/${orgId}/users`)}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-blue-700">
                  <Users className="w-5 h-5" />
                  Manage Users
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-4">
                  Manage user accounts, permissions, and roles within {currentOrg.name}. 
                  Invite new users and configure access controls.
                </p>
                <div className="flex items-center text-blue-600 font-medium">
                  View Users <ArrowRight className="w-4 h-4 ml-2" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white border border-gray-200 hover:shadow-lg transition-shadow cursor-pointer"
                  onClick={() => router.push(`/dashboard/${orgId}/regions`)}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-green-700">
                  <MapPin className="w-5 h-5" />
                  Manage Regions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-4">
                  Create, edit, and manage regions within {currentOrg.name}. 
                  Configure geographic areas and assign assistants to regions.
                </p>
                <div className="flex items-center text-green-600 font-medium">
                  View Regions <ArrowRight className="w-4 h-4 ml-2" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white border border-gray-200 hover:shadow-lg transition-shadow cursor-pointer"
                  onClick={() => router.push(`/dashboard/${orgId}/settings`)}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-gray-700">
                  <Building2 className="w-5 h-5" />
                  Organization Settings
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-4">
                  Configure organization-wide settings, manage regions, and set up 
                  global policies for {currentOrg.name}.
                </p>
                <div className="flex items-center text-gray-600 font-medium">
                  View Settings <ArrowRight className="w-4 h-4 ml-2" />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
} 