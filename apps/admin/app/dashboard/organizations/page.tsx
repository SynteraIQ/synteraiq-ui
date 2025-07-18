"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@ui/card";
import { Button } from "@ui/button";
import { Input } from "@ui/input";
import { 
  Building2, 
  MapPin, 
  Bot, 
  Users, 
  ArrowRight, 
  Plus, 
  Search,
  Filter,
  MoreHorizontal,
  Edit,
  Trash2,
  Eye,
  Calendar,
  Globe,
  Settings,
  Box
} from "lucide-react";
import { useOrgAssistant } from "../../context/OrgAssistantContext";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Sidebar from "../../components/Sidebar";
import Link from "next/link";

export default function OrganizationsPage() {
  const router = useRouter();
  const { organizations, regions, assistants } = useOrgAssistant();
  const [searchTerm, setSearchTerm] = useState("");

  // Filter organizations based on search term
  const filteredOrganizations = organizations.filter(org => {
    const matchesSearch = org.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  const getOrgStats = (orgId: string) => {
    const orgRegions = regions.filter(r => r.orgId === orgId);
    const orgAssistants = assistants.filter(a => {
      const assistantRegion = regions.find(r => r.id === a.regionId);
      return assistantRegion?.orgId === orgId;
    });
    const activeAssistants = orgAssistants.filter(a => a.status === 'Active').length;
    const totalUsers = Math.floor(Math.random() * 50) + 10; // Mock data
    const projects = Math.floor(Math.random() * 20) + 1; // Mock projects

    return {
      regions: orgRegions.length,
      assistants: orgAssistants.length,
      activeAssistants,
      totalUsers,
      projects
    };
  };

  // Mock member data for each organization
  const getMembers = (orgId: string) => {
    const memberCount = Math.floor(Math.random() * 15) + 1;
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

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar Navigation */}
      <Sidebar level="account" />
      
      {/* Main Content */}
      <div className="flex-1">
        <div className="max-w-7xl mx-auto px-6 py-8">
          {/* Breadcrumb Navigation */}
          <div className="flex items-center gap-2 text-sm text-gray-600 mb-6">
            <Link href="/dashboard/settings" className="flex items-center gap-1 hover:text-gray-900">
              <Settings className="w-4 h-4" />
              Account Settings
            </Link>
            <ArrowRight className="w-4 h-4" />
            <span className="text-gray-900 font-medium">Organizations</span>
          </div>

          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Organizations</h1>
          </div>

          {/* Action Bar */}
          <div className="flex items-center justify-between mb-8">
            <Button 
              onClick={() => router.push('/dashboard/organizations/create')}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 h-auto rounded-lg"
            >
              <Plus className="w-5 h-5 mr-2" />
              New Organization
            </Button>
            
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                placeholder="Search organizations by name and tags"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-80 h-12 text-base border-gray-300 rounded-lg focus:border-blue-500 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Organizations Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredOrganizations.map((org) => {
              const stats = getOrgStats(org.id);
              const memberData = getMembers(org.id);
              
              return (
                <Card 
                  key={org.id} 
                  className="bg-white border border-gray-200 hover:shadow-lg transition-all duration-200 cursor-pointer group"
                  onClick={() => router.push(`/dashboard/${org.id}`)}
                >
                  <CardHeader className="pb-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg font-semibold text-gray-900 mb-1">
                          {org.name}
                        </CardTitle>
                        {org.name === "default" && (
                          <p className="text-sm text-gray-500">Default Organization</p>
                        )}
                        {org.name === "SampleOrg1" && (
                          <p className="text-sm text-gray-500">Test_megha</p>
                        )}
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
          {filteredOrganizations.length === 0 && (
            <Card className="bg-white border border-gray-200">
              <CardContent className="flex flex-col items-center justify-center py-16">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-6">
                  <Building2 className="w-10 h-10 text-gray-400" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  {searchTerm ? "No organizations found" : "No organizations yet"}
                </h3>
                <p className="text-gray-600 text-center mb-6 max-w-md">
                  {searchTerm 
                    ? "Try adjusting your search criteria to find what you're looking for."
                    : "Get started by creating your first organization to begin managing your business units."
                  }
                </p>
                <Button 
                  onClick={() => router.push('/dashboard/organizations/create')}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 h-auto"
                >
                  <Plus className="w-5 h-5 mr-2" />
                  Create Your First Organization
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
} 