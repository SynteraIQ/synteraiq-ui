"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@synteraiq/design-system";
import { Button } from "@synteraiq/design-system";
import { Bot, Users, Building2, ArrowRight, Sparkles, MapPin } from "lucide-react";
import { useOrgAssistant } from "../../../../context/OrgAssistantContext";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Sidebar from "../../../../components/Sidebar";

export default function RegionDashboard() {
  const { orgId, regionId } = useParams();
  const router = useRouter();
  const { organizations, regions, selectedOrgId, selectedRegionId, assistants } = useOrgAssistant();
  const [currentOrg, setCurrentOrg] = useState<any>(null);
  const [currentRegion, setCurrentRegion] = useState<any>(null);

  useEffect(() => {
    const org = organizations.find(o => o.id === orgId);
    const region = regions.find(r => r.id === regionId && r.orgId === orgId);
    setCurrentOrg(org);
    setCurrentRegion(region);
  }, [orgId, regionId, organizations, regions]);

  if (!currentOrg || !currentRegion) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <MapPin className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Region Not Found</h2>
          <p className="text-gray-600 mb-4">The requested region could not be found.</p>
          <Button onClick={() => router.push('/dashboard')}>
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  // Filter assistants for this region
  const regionAssistants = assistants.filter(a => a.regionId === regionId);
  const activeAssistants = regionAssistants.filter(a => a.status === 'Active').length;
  const totalUsers = Math.floor(Math.random() * 15) + 3;

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar Navigation */}
      <Sidebar level="region" orgId={orgId as string} regionId={regionId as string} />
      
      {/* Main Content */}
      <div className="flex-1">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="flex items-center gap-3 mb-6">
            <MapPin className="w-8 h-8 text-green-600" />
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{currentRegion.name}</h1>
              <p className="text-gray-600">Region Dashboard - {currentOrg.name}</p>
            </div>
          </div>

          {/* Overview Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card className="bg-white border border-gray-200">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Assistants</CardTitle>
                <Bot className="h-4 w-4 text-purple-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-purple-600">{activeAssistants}</div>
                <p className="text-xs text-gray-500">out of {regionAssistants.length} total</p>
              </CardContent>
            </Card>

            <Card className="bg-white border border-gray-200">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Users</CardTitle>
                <Users className="h-4 w-4 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">{totalUsers}</div>
                <p className="text-xs text-gray-500">active users</p>
              </CardContent>
            </Card>

            <Card className="bg-white border border-gray-200">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Organization</CardTitle>
                <Building2 className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{currentOrg.name}</div>
                <p className="text-xs text-gray-500">parent organization</p>
              </CardContent>
            </Card>
          </div>

          {/* Assistants Section */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Assistants in this Region</h2>
              <Button 
                onClick={() => router.push(`/dashboard/${orgId}/regions/${regionId}/assistants/create`)}
                className="bg-purple-600 hover:bg-purple-700"
              >
                <Sparkles className="w-4 h-4 mr-2" />
                Create Assistant
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {regionAssistants.map((assistant) => (
                <Card key={assistant.id} className="bg-white border border-gray-200 hover:shadow-lg transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                        <Bot className="w-5 h-5 text-purple-600" />
                      </div>
                      <div>
                        <CardTitle className="text-lg font-semibold text-gray-900">
                          {assistant.name}
                        </CardTitle>
                        <p className="text-sm text-gray-600">
                          Role: {assistant.role}
                        </p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Status:</span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          assistant.status === 'Active' 
                            ? 'bg-green-100 text-green-700' 
                            : 'bg-gray-100 text-gray-700'
                        }`}>
                          {assistant.status}
                        </span>
                      </div>
                      
                      <div className="flex gap-2">
                        <Button 
                          className="flex-1 bg-purple-600 hover:bg-purple-700 text-white"
                          onClick={() => router.push(`/dashboard/${orgId}/regions/${regionId}/assistants/${assistant.id}`)}
                        >
                          <Bot className="w-4 h-4 mr-2" />
                          Manage Assistant
                        </Button>
                        <Button 
                          variant="outline"
                          className="flex-1"
                          onClick={() => router.push(`/dashboard/${orgId}/regions/${regionId}/assistants/${assistant.id}/users`)}
                        >
                          <Users className="w-4 h-4 mr-2" />
                          Users
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}

              {/* Create New Assistant Card */}
              <Card className="bg-white border-2 border-dashed border-gray-300 hover:border-purple-400 transition-colors cursor-pointer">
                <CardContent className="flex flex-col items-center justify-center py-8">
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                    <Sparkles className="w-6 h-6 text-purple-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Create New Assistant
                  </h3>
                  <p className="text-sm text-gray-600 text-center mb-4">
                    Add a new AI assistant to this region
                  </p>
                  <Button 
                    className="bg-purple-600 hover:bg-purple-700 text-white"
                    onClick={() => router.push(`/dashboard/${orgId}/regions/${regionId}/assistants/create`)}
                  >
                    <Sparkles className="w-4 h-4 mr-2" />
                    Create Assistant
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="bg-white border border-gray-200">
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-gray-900">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => router.push(`/dashboard/${orgId}`)}
                >
                  <Building2 className="w-4 h-4 mr-2" />
                  Back to Organization Dashboard
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => router.push('/dashboard')}
                >
                  <ArrowRight className="w-4 h-4 mr-2" />
                  Back to Account Dashboard
                </Button>
              </CardContent>
            </Card>

            <Card className="bg-white border border-gray-200">
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-gray-900">Region Info</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Region Name:</span>
                  <span className="text-sm font-medium">{currentRegion.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Organization:</span>
                  <span className="text-sm font-medium">{currentOrg.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Active Assistants:</span>
                  <span className="text-sm font-medium">{activeAssistants}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
} 