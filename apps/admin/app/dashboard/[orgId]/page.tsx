"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@synteraiq/design-system";
import { Button } from "@synteraiq/design-system";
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
  const totalUsers = 12; // Mock data - fixed value to prevent hydration issues

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar Navigation */}
      <Sidebar level="organization" orgId={orgId as string} />
      
      {/* Main Content */}
      <div className="flex-1">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center gap-2 mb-4">
            <Building2 className="w-6 h-6 text-blue-600" />
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{currentOrg.name}</h1>
              <p className="text-sm text-gray-600">Organization Dashboard</p>
            </div>
          </div>

          {/* Overview Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <Card className="bg-white border border-gray-200 shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs font-medium text-gray-600">Regions</CardTitle>
                <MapPin className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-lg font-bold text-green-600">{orgRegions.length}</div>
                <p className="text-xs text-gray-500">geographic areas</p>
              </CardContent>
            </Card>

            <Card className="bg-white border border-gray-200 shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs font-medium text-gray-600">Active Assistants</CardTitle>
                <Bot className="h-4 w-4 text-purple-600" />
              </CardHeader>
              <CardContent>
                <div className="text-lg font-bold text-purple-600">{activeAssistants}</div>
                <p className="text-xs text-gray-500">out of {orgAssistants.length} total</p>
              </CardContent>
            </Card>

            <Card className="bg-white border border-gray-200 shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs font-medium text-gray-600">Total Users</CardTitle>
                <Users className="h-4 w-4 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-lg font-bold text-blue-600">{totalUsers}</div>
                <p className="text-xs text-gray-500">active members</p>
              </CardContent>
            </Card>

            <Card className="bg-white border border-gray-200 shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs font-medium text-gray-600">Organization Status</CardTitle>
                <Sparkles className="h-4 w-4 text-orange-600" />
              </CardHeader>
              <CardContent>
                <div className="text-lg font-bold text-orange-600">Active</div>
                <p className="text-xs text-gray-500">fully operational</p>
              </CardContent>
            </Card>
          </div>

          {/* Regions Grid */}
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-3">Regions</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {orgRegions.map((region) => {
                const regionAssistants = assistants.filter(a => a.regionId === region.id);
                const activeRegionAssistants = regionAssistants.filter(a => a.status === 'Active').length;
                
                return (
                  <Card 
                    key={region.id} 
                    className="bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                    onClick={() => router.push(`/dashboard/${orgId}/regions/${region.id}`)}
                  >
                    <CardHeader className="pb-2">
                      <CardTitle className="flex items-center gap-2 text-green-700 text-sm">
                        <MapPin className="w-4 h-4" />
                        {region.name}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-gray-600">Assistants:</span>
                          <span className="text-xs font-medium text-gray-900">
                            {activeRegionAssistants} active / {regionAssistants.length} total
                          </span>
                        </div>
                        <div className="flex items-center text-green-600 font-medium text-xs">
                          View Region <ArrowRight className="w-3 h-3 ml-1" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => router.push(`/dashboard/${orgId}/users`)}>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-blue-700 text-sm">
                  <Users className="w-4 h-4" />
                  Manage Users
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <p className="text-xs text-gray-600 mb-3">
                  Manage user accounts, permissions, and roles within {currentOrg.name}. 
                  Invite new users and configure access controls.
                </p>
                <div className="flex items-center text-blue-600 font-medium text-xs">
                  View Users <ArrowRight className="w-3 h-3 ml-1" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => router.push(`/dashboard/${orgId}/regions`)}>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-green-700 text-sm">
                  <MapPin className="w-4 h-4" />
                  Manage Regions
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <p className="text-xs text-gray-600 mb-3">
                  Create, edit, and manage regions within {currentOrg.name}. 
                  Configure geographic areas and assign assistants to regions.
                </p>
                <div className="flex items-center text-green-600 font-medium text-xs">
                  View Regions <ArrowRight className="w-3 h-3 ml-1" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => router.push(`/dashboard/${orgId}/settings`)}>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-gray-700 text-sm">
                  <Building2 className="w-4 h-4" />
                  Organization Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <p className="text-xs text-gray-600 mb-3">
                  Configure organization-wide settings, manage regions, and set up 
                  global policies for {currentOrg.name}.
                </p>
                <div className="flex items-center text-gray-600 font-medium text-xs">
                  View Settings <ArrowRight className="w-3 h-3 ml-1" />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
} 