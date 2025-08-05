"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@synteraiq/design-system";
import { Button } from "@synteraiq/design-system";
import { Input } from "@synteraiq/design-system";
import { 
  MapPin, 
  Bot, 
  Users, 
  Plus, 
  Search,
  MoreHorizontal,
  Edit,
  Trash2,
  Eye,
  Building2,
  ArrowRight,
  Settings,
  Box
} from "lucide-react";
import { useOrgAssistant } from "../../../context/OrgAssistantContext";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Sidebar from "../../../components/Sidebar";
import Link from "next/link";

export default function RegionsPage() {
  const { orgId } = useParams();
  const router = useRouter();
  const { organizations, regions, assistants } = useOrgAssistant();
  const [searchTerm, setSearchTerm] = useState("");
  const [currentOrg, setCurrentOrg] = useState<any>(null);

  useEffect(() => {
    const org = organizations.find(o => o.id === orgId);
    setCurrentOrg(org);
  }, [orgId, organizations]);

  // Filter regions for this organization
  const orgRegions = regions.filter(r => r.orgId === orgId);
  
  // Filter regions based on search term
  const filteredRegions = orgRegions.filter(region => 
    region.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getRegionStats = (regionId: string) => {
    const regionAssistants = assistants.filter(a => a.regionId === regionId);
    const activeAssistants = regionAssistants.filter(a => a.status === 'Active').length;
    const totalUsers = 15; // Mock data - fixed value to prevent hydration issues
    const projects = 6; // Mock projects - fixed value to prevent hydration issues

    return {
      assistants: regionAssistants.length,
      activeAssistants,
      totalUsers,
      projects
    };
  };

  // Mock member data for each region
  const getMembers = (regionId: string) => {
    const memberCount = 7; // Fixed value to prevent hydration issues
    const members = [
      { initials: "RS", color: "bg-yellow-500" },
      { initials: "SD", color: "bg-orange-500" },
      { initials: "M", color: "bg-green-500" },
      { initials: "DB", color: "bg-red-500" },
      { initials: "RB", color: "bg-red-500" },
      { initials: "MM", color: "bg-orange-500" },
    ];
    
    return {
      members: members.slice(0, Math.min(4, memberCount)),
      total: memberCount,
      additional: Math.max(0, memberCount - 4)
    };
  };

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

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar Navigation */}
      <Sidebar level="organization" orgId={orgId as string} />
      
      {/* Main Content */}
      <div className="flex-1">
        <div className="max-w-7xl mx-auto px-6 py-8">
          {/* Breadcrumb Navigation */}
          <div className="flex items-center gap-2 text-sm text-gray-600 mb-6">
            <Link href="/dashboard" className="flex items-center gap-1 hover:text-gray-900">
              <Building2 className="w-4 h-4" />
              Organizations
            </Link>
            <ArrowRight className="w-4 h-4" />
            <Link href={`/dashboard/${orgId}`} className="hover:text-gray-900">
              {currentOrg.name}
            </Link>
            <ArrowRight className="w-4 h-4" />
            <span className="text-gray-900 font-medium">Regions</span>
          </div>

          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Regions</h1>
          </div>

          {/* Action Bar */}
          <div className="flex items-center justify-between mb-8">
            <Button 
              onClick={() => router.push(`/dashboard/${orgId}/regions/create`)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 h-auto rounded-lg"
            >
              <Plus className="w-5 h-5 mr-2" />
              New Region
            </Button>
            
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                placeholder="Search regions by name and tags"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-80 h-12 text-base border-gray-300 rounded-lg focus:border-blue-500 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Regions Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRegions.map((region) => {
              const stats = getRegionStats(region.id);
              const memberData = getMembers(region.id);
              
              return (
                <Card 
                  key={region.id} 
                  className="bg-white border border-gray-200 hover:shadow-lg transition-all duration-200 cursor-pointer group"
                  onClick={() => router.push(`/dashboard/${orgId}/regions/${region.id}`)}
                >
                  <CardHeader className="pb-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg font-semibold text-gray-900 mb-1">
                          {region.name}
                        </CardTitle>
                        <p className="text-sm text-gray-500">Geographic Region</p>
                      </div>
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity">
                        <MoreHorizontal className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="pt-0">
                    {/* Projects Section */}
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                        <Box className="w-4 h-4 text-blue-600" />
                      </div>
                      <div>
                        <div className="text-lg font-semibold text-gray-900">{stats.projects}</div>
                        <div className="text-sm text-gray-600">Projects</div>
                      </div>
                    </div>

                    {/* Members Section */}
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        {memberData.members.map((member, index) => (
                          <div
                            key={index}
                            className={`w-8 h-8 ${member.color} rounded-full flex items-center justify-center text-white text-xs font-medium`}
                          >
                            {member.initials}
                          </div>
                        ))}
                        {memberData.additional > 0 && (
                          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-xs font-medium">
                            +{memberData.additional}
                          </div>
                        )}
                      </div>
                      <div className="text-sm text-gray-600">
                        {memberData.total} {memberData.total === 1 ? 'Member' : 'Members'}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Empty State */}
          {filteredRegions.length === 0 && (
            <Card className="bg-white border border-gray-200">
              <CardContent className="flex flex-col items-center justify-center py-16">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-6">
                  <MapPin className="w-10 h-10 text-gray-400" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  {searchTerm ? "No regions found" : "No regions yet"}
                </h3>
                <p className="text-gray-600 text-center mb-6 max-w-md">
                  {searchTerm 
                    ? "Try adjusting your search criteria to find what you're looking for."
                    : "Get started by creating your first region to begin managing geographic areas."
                  }
                </p>
                <Button 
                  onClick={() => router.push(`/dashboard/${orgId}/regions/create`)}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 h-auto"
                >
                  <Plus className="w-5 h-5 mr-2" />
                  Create Your First Region
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
} 