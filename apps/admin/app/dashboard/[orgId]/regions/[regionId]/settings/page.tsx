"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@synteraiq/design-system";
import { Button } from "@synteraiq/design-system";
import { Input } from "@synteraiq/design-system";
import { Label } from "@synteraiq/design-system";
import { 
  Building2, 
  MapPin, 
  Bot, 
  Users, 
  ArrowRight, 
  Plus, 
  Search,
  MoreHorizontal,
  Edit,
  Trash2,
  Eye,
  Settings,
  Save,
  Globe,
  Mail,
  Phone,
  MapPin as MapPinIcon
} from "lucide-react";
import { useOrgAssistant } from "../../../../../context/OrgAssistantContext";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Sidebar from "../../../../../components/Sidebar";
import Link from "next/link";

export default function RegionSettingsPage() {
  const { orgId, regionId } = useParams();
  const router = useRouter();
  const { organizations, regions, assistants } = useOrgAssistant();
  const [currentOrg, setCurrentOrg] = useState<any>(null);
  const [currentRegion, setCurrentRegion] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    location: "",
    timezone: "",
    manager: "",
    contactEmail: "",
    contactPhone: ""
  });

  useEffect(() => {
    const org = organizations.find(o => o.id === orgId);
    const region = regions.find(r => r.id === regionId && r.orgId === orgId);
    setCurrentOrg(org);
    setCurrentRegion(region);
    if (region) {
      setFormData({
        name: region.name || "",
        description: "",
        location: "",
        timezone: "UTC",
        manager: "",
        contactEmail: "",
        contactPhone: ""
      });
    }
  }, [orgId, regionId, organizations, regions]);

  const handleSave = () => {
    // TODO: Implement save functionality
    setIsEditing(false);
  };

  const getRegionStats = () => {
    const regionAssistants = assistants.filter(a => a.regionId === regionId);
    const activeAssistants = regionAssistants.filter(a => a.status === 'Active').length;
    const totalUsers = Math.floor(Math.random() * 20) + 5;
    const projects = Math.floor(Math.random() * 10) + 1;

    return {
      assistants: regionAssistants.length,
      activeAssistants,
      totalUsers,
      projects
    };
  };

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

  const stats = getRegionStats();

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar Navigation */}
      <Sidebar level="region" orgId={orgId as string} regionId={regionId as string} />
      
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
            <Link href={`/dashboard/${orgId}/regions`} className="hover:text-gray-900">
              Regions
            </Link>
            <ArrowRight className="w-4 h-4" />
            <Link href={`/dashboard/${orgId}/regions/${regionId}`} className="hover:text-gray-900">
              {currentRegion.name}
            </Link>
            <ArrowRight className="w-4 h-4" />
            <span className="text-gray-900 font-medium">Settings</span>
          </div>

          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Region Settings</h1>
              <p className="text-gray-600">Manage settings and configuration for {currentRegion.name}</p>
            </div>
            <div className="flex gap-3">
              {isEditing ? (
                <>
                  <Button 
                    variant="outline"
                    onClick={() => setIsEditing(false)}
                  >
                    Cancel
                  </Button>
                  <Button 
                    onClick={handleSave}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    <Save className="w-4 h-4 mr-2" />
                    Save Changes
                  </Button>
                </>
              ) : (
                <Button 
                  onClick={() => setIsEditing(true)}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Edit Settings
                </Button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Settings */}
            <div className="lg:col-span-2 space-y-6">
              {/* Basic Information */}
              <Card className="bg-white border border-gray-200">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-green-600" />
                    Basic Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="name">Region Name</Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        disabled={!isEditing}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="location">Location</Label>
                      <Input
                        id="location"
                        value={formData.location}
                        onChange={(e) => setFormData({...formData, location: e.target.value})}
                        disabled={!isEditing}
                        className="mt-1"
                        placeholder="e.g., North America, Europe, Asia-Pacific"
                      />
                    </div>
                    <div>
                      <Label htmlFor="timezone">Timezone</Label>
                      <Input
                        id="timezone"
                        value={formData.timezone}
                        onChange={(e) => setFormData({...formData, timezone: e.target.value})}
                        disabled={!isEditing}
                        className="mt-1"
                        placeholder="e.g., UTC, EST, PST"
                      />
                    </div>
                    <div>
                      <Label htmlFor="manager">Regional Manager</Label>
                      <Input
                        id="manager"
                        value={formData.manager}
                        onChange={(e) => setFormData({...formData, manager: e.target.value})}
                        disabled={!isEditing}
                        className="mt-1"
                        placeholder="Manager name"
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="description">Description</Label>
                    <textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => setFormData({...formData, description: e.target.value})}
                      disabled={!isEditing}
                      rows={3}
                      className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50"
                      placeholder="Describe the region's purpose and scope..."
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Contact Information */}
              <Card className="bg-white border border-gray-200">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Mail className="w-5 h-5 text-blue-600" />
                    Contact Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="contactEmail">Contact Email</Label>
                      <Input
                        id="contactEmail"
                        type="email"
                        value={formData.contactEmail}
                        onChange={(e) => setFormData({...formData, contactEmail: e.target.value})}
                        disabled={!isEditing}
                        className="mt-1"
                        placeholder="region@company.com"
                      />
                    </div>
                    <div>
                      <Label htmlFor="contactPhone">Contact Phone</Label>
                      <Input
                        id="contactPhone"
                        value={formData.contactPhone}
                        onChange={(e) => setFormData({...formData, contactPhone: e.target.value})}
                        disabled={!isEditing}
                        className="mt-1"
                        placeholder="+1 (555) 123-4567"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Region Stats */}
              <Card className="bg-white border border-gray-200">
                <CardHeader>
                  <CardTitle className="text-lg">Region Overview</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Assistants</span>
                    <span className="font-semibold">{stats.assistants}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Active Assistants</span>
                    <span className="font-semibold text-green-600">{stats.activeAssistants}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Total Users</span>
                    <span className="font-semibold">{stats.totalUsers}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Projects</span>
                    <span className="font-semibold">{stats.projects}</span>
                  </div>
                </CardContent>
              </Card>

              {/* Quick Actions */}
              <Card className="bg-white border border-gray-200">
                <CardHeader>
                  <CardTitle className="text-lg">Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button 
                    variant="outline" 
                    className="w-full justify-start"
                    onClick={() => router.push(`/dashboard/${orgId}/regions/${regionId}/assistants`)}
                  >
                    <Bot className="w-4 h-4 mr-2" />
                    Manage Assistants
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full justify-start"
                    onClick={() => router.push(`/dashboard/${orgId}/regions/${regionId}/users`)}
                  >
                    <Users className="w-4 h-4 mr-2" />
                    Manage Users
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full justify-start"
                    onClick={() => router.push(`/dashboard/${orgId}/regions/${regionId}`)}
                  >
                    <Eye className="w-4 h-4 mr-2" />
                    View Region Dashboard
                  </Button>
                </CardContent>
              </Card>

              {/* Organization Info */}
              <Card className="bg-white border border-gray-200">
                <CardHeader>
                  <CardTitle className="text-lg">Organization</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-2 text-sm">
                    <Building2 className="w-4 h-4 text-gray-500" />
                    <span className="text-gray-900">{currentOrg.name}</span>
                  </div>
                  <Button 
                    variant="link" 
                    className="p-0 h-auto text-sm text-blue-600 hover:text-blue-700"
                    onClick={() => router.push(`/dashboard/${orgId}/settings`)}
                  >
                    View Organization Settings
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 