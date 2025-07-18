"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@ui/card";
import { Button } from "@ui/button";
import { Badge } from "@ui/badge";
import { 
  Bot, ArrowLeft, Settings, Users, Edit, Play, Pause, Activity, 
  MessageSquare, BarChart3, FileText, Upload, CheckCircle, Clock, 
  AlertCircle, TrendingUp, DollarSign, Calendar, Filter, Search,
  Plus, Download, Eye, MoreHorizontal, Star, Target, PieChart, Workflow,
  LayoutDashboard, Target as TargetIcon, FileText as FileTextIcon, 
  CheckCircle as CheckCircleIcon, Workflow as WorkflowIcon, MapPin, Building2
} from "lucide-react";
import { useOrgAssistant } from "../../../../../../context/OrgAssistantContext";
import { useParams, useRouter, usePathname } from "next/navigation";
import { useEffect, useState } from "react";

// Mock data for CapEx Assistant
const mockAOPData = {
  totalBudget: 50000000,
  allocatedBudget: 35000000,
  remainingBudget: 15000000,
  categories: [
    { name: 'Infrastructure', budget: 20000000, spent: 15000000, color: 'bg-blue-500' },
    { name: 'Technology', budget: 15000000, spent: 10000000, color: 'bg-green-500' },
    { name: 'Operations', budget: 10000000, spent: 7000000, color: 'bg-purple-500' },
    { name: 'Maintenance', budget: 5000000, spent: 3000000, color: 'bg-orange-500' }
  ]
};

const mockProposals = [
  { id: '1', title: 'New Terminal Expansion', amount: 15000000, status: 'Pending Review', priority: 'High', department: 'Infrastructure', submittedBy: 'John Doe', submittedDate: '2024-01-15', description: 'Expansion of Terminal 3 to accommodate increased passenger traffic' },
  { id: '2', title: 'AI-Powered Security System', amount: 8000000, status: 'Under Review', priority: 'Medium', department: 'Technology', submittedBy: 'Jane Smith', submittedDate: '2024-01-20', description: 'Implementation of advanced AI security monitoring system' },
  { id: '3', title: 'Runway Maintenance', amount: 5000000, status: 'Approved', priority: 'High', department: 'Operations', submittedBy: 'Mike Johnson', submittedDate: '2024-01-10', description: 'Critical runway maintenance and safety upgrades' },
  { id: '4', title: 'Passenger Experience App', amount: 3000000, status: 'Rejected', priority: 'Low', department: 'Technology', submittedBy: 'Sarah Wilson', submittedDate: '2024-01-05', description: 'Mobile app for enhanced passenger experience' }
];

const mockApprovedProjects = [
  { id: '1', title: 'Terminal 3 Expansion', amount: 15000000, progress: 75, startDate: '2024-01-01', endDate: '2024-12-31', status: 'In Progress', department: 'Infrastructure', manager: 'John Doe' },
  { id: '2', title: 'Security System Upgrade', amount: 8000000, progress: 45, startDate: '2024-02-01', endDate: '2024-08-31', status: 'In Progress', department: 'Technology', manager: 'Jane Smith' },
  { id: '3', title: 'Runway Maintenance', amount: 5000000, progress: 100, startDate: '2024-01-15', endDate: '2024-03-15', status: 'Completed', department: 'Operations', manager: 'Mike Johnson' },
  { id: '4', title: 'Baggage Handling System', amount: 12000000, progress: 20, startDate: '2024-03-01', endDate: '2025-02-28', status: 'In Progress', department: 'Operations', manager: 'David Brown' }
];

const navigationItems = [
  { id: 'overview', name: 'Overview', icon: LayoutDashboard, href: '' },
  { id: 'aop', name: 'AOP Management', icon: TargetIcon, href: '/aop' },
  { id: 'proposals', name: 'Proposals', icon: FileTextIcon, href: '/proposals' },
  { id: 'projects', name: 'Approved Projects', icon: CheckCircleIcon, href: '/projects' },
  { id: 'workflows', name: 'Workflows', icon: WorkflowIcon, href: '/workflows' },
];

export default function CapExAssistantDashboard() {
  const { orgId, regionId, assistantId } = useParams();
  const router = useRouter();
  const pathname = usePathname();
  const { organizations, regions, assistants } = useOrgAssistant();
  const [currentOrg, setCurrentOrg] = useState<any>(null);
  const [currentRegion, setCurrentRegion] = useState<any>(null);
  const [currentAssistant, setCurrentAssistant] = useState<any>(null);
  const [activeSection, setActiveSection] = useState("overview");

  useEffect(() => {
    const org = organizations.find(o => o.id === orgId);
    const region = regions.find(r => r.id === regionId && r.orgId === orgId);
    const assistant = assistants.find(a => a.id === assistantId && a.regionId === regionId);
    setCurrentOrg(org);
    setCurrentRegion(region);
    setCurrentAssistant(assistant);
    
    // Determine active section from pathname
    const path = pathname.split('/').pop();
    if (path && navigationItems.find(item => item.id === path)) {
      setActiveSection(path);
    } else {
      setActiveSection("overview");
    }
  }, [orgId, regionId, assistantId, organizations, regions, assistants, pathname]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Approved': return 'bg-green-100 text-green-700';
      case 'Pending Review': return 'bg-yellow-100 text-yellow-700';
      case 'Under Review': return 'bg-blue-100 text-blue-700';
      case 'Rejected': return 'bg-red-100 text-red-700';
      case 'In Progress': return 'bg-purple-100 text-purple-700';
      case 'Completed': return 'bg-green-100 text-green-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'High': return 'bg-red-100 text-red-700';
      case 'Medium': return 'bg-yellow-100 text-yellow-700';
      case 'Low': return 'bg-green-100 text-green-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const handleNavigation = (sectionId: string) => {
    setActiveSection(sectionId);
    if (sectionId === 'overview') {
      router.push(`/dashboard/${orgId}/regions/${regionId}/assistants/${assistantId}`);
    } else {
      router.push(`/dashboard/${orgId}/regions/${regionId}/assistants/${assistantId}${navigationItems.find(item => item.id === sectionId)?.href}`);
    }
  };

  if (!currentOrg || !currentRegion || !currentAssistant) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Bot className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Assistant Not Found</h2>
          <p className="text-gray-600 mb-4">The requested assistant could not be found.</p>
          <Button onClick={() => router.push(`/dashboard/${orgId}/regions/${regionId}`)}>
            Back to Region
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar Navigation */}
      <div className="w-64 bg-white border-r border-gray-200 flex flex-col">

        {/* Navigation */}
        <nav className="flex-1 p-4">
          <ul className="space-y-2">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <li key={item.id}>
                  <button
                    onClick={() => handleNavigation(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors ${
                      isActive
                        ? 'bg-purple-100 text-purple-700 border border-purple-200'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <Icon className={`w-5 h-5 ${isActive ? 'text-purple-600' : 'text-gray-500'}`} />
                    <span className="font-medium">{item.name}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Footer Actions */}
        <div className="p-4 border-t border-gray-200">
          <div className="space-y-2">
            <Button 
              variant="outline" 
              size="sm" 
              className="w-full"
              onClick={() => router.push(`/dashboard/${orgId}/regions/${regionId}/assistants/${assistantId}/users`)}
            >
              <Users className="w-4 h-4 mr-2" />
              Manage Users
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              className="w-full"
            >
              <Settings className="w-4 h-4 mr-2" />
              Settings
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{currentAssistant.name}</h1>
              <p className="text-gray-600">CapEx Management Dashboard</p>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm">
                <Download className="w-4 h-4 mr-2" />
                Export Report
              </Button>
              <Button size="sm">
                <Plus className="w-4 h-4 mr-2" />
                New Proposal
              </Button>
            </div>
          </div>
        </div>

        {/* Content Area */}
        <div className="p-6">
          {activeSection === "overview" && (
            <div className="space-y-6">
              {/* Overview Stats */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Budget</CardTitle>
                    <DollarSign className="h-4 w-4 text-green-600" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{formatCurrency(mockAOPData.totalBudget)}</div>
                    <p className="text-xs text-muted-foreground">Annual Operating Plan</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Allocated</CardTitle>
                    <Target className="h-4 w-4 text-blue-600" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{formatCurrency(mockAOPData.allocatedBudget)}</div>
                    <p className="text-xs text-muted-foreground">70% of total budget</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Pending Proposals</CardTitle>
                    <FileText className="h-4 w-4 text-orange-600" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">12</div>
                    <p className="text-xs text-muted-foreground">Awaiting review</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Active Projects</CardTitle>
                    <CheckCircle className="h-4 w-4 text-purple-600" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">8</div>
                    <p className="text-xs text-muted-foreground">In progress</p>
                  </CardContent>
                </Card>
              </div>

              {/* Budget Overview */}
              <Card>
                <CardHeader>
                  <CardTitle>Budget Overview</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Total Budget</span>
                      <span className="text-sm font-bold">{formatCurrency(mockAOPData.totalBudget)}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-green-500 h-2 rounded-full" 
                        style={{ width: `${(mockAOPData.allocatedBudget / mockAOPData.totalBudget) * 100}%` }}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">Allocated:</span>
                        <span className="font-medium ml-2">{formatCurrency(mockAOPData.allocatedBudget)}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Remaining:</span>
                        <span className="font-medium ml-2">{formatCurrency(mockAOPData.remainingBudget)}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Recent Activity */}
              <Card>
                <CardHeader>
                  <CardTitle>Recent Activity</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-green-500 rounded-full" />
                      <div className="flex-1">
                        <p className="text-sm font-medium">New proposal submitted</p>
                        <p className="text-xs text-gray-600">Terminal Expansion Project - $15M</p>
                      </div>
                      <span className="text-xs text-gray-500">2 hours ago</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-blue-500 rounded-full" />
                      <div className="flex-1">
                        <p className="text-sm font-medium">Project status updated</p>
                        <p className="text-xs text-gray-600">Security System Upgrade - 45% complete</p>
                      </div>
                      <span className="text-xs text-gray-500">1 day ago</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-purple-500 rounded-full" />
                      <div className="flex-1">
                        <p className="text-sm font-medium">Budget allocation approved</p>
                        <p className="text-xs text-gray-600">Technology category - $5M additional</p>
                      </div>
                      <span className="text-xs text-gray-500">3 days ago</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Other sections would be implemented here */}
          {activeSection !== "overview" && (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <FileText className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {navigationItems.find(item => item.id === activeSection)?.name} Section
              </h3>
              <p className="text-gray-600">
                This section is under development. Please check back later.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
} 