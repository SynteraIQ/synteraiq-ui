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
  CheckCircle as CheckCircleIcon, Workflow as WorkflowIcon
} from "lucide-react";
import { useOrgAssistant } from "../../../../context/OrgAssistantContext";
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
  const { orgId, assistantId } = useParams();
  const router = useRouter();
  const pathname = usePathname();
  const { organizations, assistants } = useOrgAssistant();
  const [currentOrg, setCurrentOrg] = useState<any>(null);
  const [currentAssistant, setCurrentAssistant] = useState<any>(null);
  const [activeSection, setActiveSection] = useState("overview");

  useEffect(() => {
    const org = organizations.find(o => o.id === orgId);
    const assistant = assistants.find(a => a.id === assistantId && a.orgId === orgId);
    setCurrentOrg(org);
    setCurrentAssistant(assistant);
    
    // Determine active section from pathname
    const path = pathname.split('/').pop();
    if (path && navigationItems.find(item => item.id === path)) {
      setActiveSection(path);
    } else {
      setActiveSection("overview");
    }
  }, [orgId, assistantId, organizations, assistants, pathname]);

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
      router.push(`/dashboard/${orgId}/assistants/${assistantId}`);
    } else {
      router.push(`/dashboard/${orgId}/assistants/${assistantId}${navigationItems.find(item => item.id === sectionId)?.href}`);
    }
  };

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
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar Navigation */}
      <div className="w-64 bg-white border-r border-gray-200 flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <Bot className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <h2 className="font-semibold text-gray-900">{currentAssistant.name}</h2>
              <p className="text-sm text-gray-600">{currentOrg.name}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full" />
            <span className="text-sm text-green-700 font-medium">Active</span>
          </div>
        </div>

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
              onClick={() => router.push(`/dashboard/${orgId}/assistants/${assistantId}/users`)}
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
        <div className="max-w-7xl mx-auto px-6 py-6">
          {/* Page Header */}
          <div className="mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  {navigationItems.find(item => item.id === activeSection)?.name || 'Overview'}
                </h1>
                <p className="text-gray-600 mt-1">
                  {activeSection === 'overview' && 'CapEx management overview and key metrics'}
                  {activeSection === 'aop' && 'Annual Operating Plan management and budget allocation'}
                  {activeSection === 'proposals' && 'Review and manage CapEx proposals'}
                  {activeSection === 'projects' && 'Track approved projects and their progress'}
                  {activeSection === 'workflows' && 'Manage approval flows and automation rules'}
                </p>
              </div>
              <div className="flex items-center gap-3">
                {activeSection === 'proposals' && (
                  <Button size="sm">
                    <Plus className="w-4 h-4 mr-2" />
                    New Proposal
                  </Button>
                )}
                {activeSection === 'workflows' && (
                  <Button size="sm">
                    <Plus className="w-4 h-4 mr-2" />
                    Create Workflow
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* Content based on active section */}
          {activeSection === 'overview' && (
            <div className="space-y-6">
              {/* Key Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <Card className="bg-white border border-gray-200">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-gray-600">Total Budget</CardTitle>
                    <DollarSign className="h-4 w-4 text-green-600" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-green-600">{formatCurrency(mockAOPData.totalBudget)}</div>
                    <p className="text-xs text-gray-500">Annual Operating Plan</p>
                  </CardContent>
                </Card>

                <Card className="bg-white border border-gray-200">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-gray-600">Allocated</CardTitle>
                    <TrendingUp className="h-4 w-4 text-blue-600" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-blue-600">{formatCurrency(mockAOPData.allocatedBudget)}</div>
                    <p className="text-xs text-gray-500">70% of total budget</p>
                  </CardContent>
                </Card>

                <Card className="bg-white border border-gray-200">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-gray-600">Active Proposals</CardTitle>
                    <FileText className="h-4 w-4 text-purple-600" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-purple-600">{mockProposals.filter(p => p.status === 'Pending Review' || p.status === 'Under Review').length}</div>
                    <p className="text-xs text-gray-500">Under review</p>
                  </CardContent>
                </Card>

                <Card className="bg-white border border-gray-200">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-gray-600">Active Projects</CardTitle>
                    <CheckCircle className="h-4 w-4 text-orange-600" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-orange-600">{mockApprovedProjects.filter(p => p.status === 'In Progress').length}</div>
                    <p className="text-xs text-gray-500">In progress</p>
                  </CardContent>
                </Card>
              </div>

              {/* Budget Allocation Chart */}
              <Card className="bg-white border border-gray-200">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <PieChart className="w-5 h-5 text-purple-600" />
                    Budget Allocation by Category
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {mockAOPData.categories.map((category, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`w-4 h-4 rounded ${category.color}`} />
                          <span className="font-medium text-gray-900">{category.name}</span>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <div className="font-semibold text-gray-900">{formatCurrency(category.budget)}</div>
                            <div className="text-sm text-gray-500">Budget</div>
                          </div>
                          <div className="text-right">
                            <div className="font-semibold text-gray-900">{formatCurrency(category.spent)}</div>
                            <div className="text-sm text-gray-500">Spent</div>
                          </div>
                          <div className="w-32 bg-gray-200 rounded-full h-2">
                            <div 
                              className={`h-2 rounded-full ${category.color.replace('bg-', 'bg-')}`}
                              style={{ width: `${(category.spent / category.budget) * 100}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Quick Actions */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card className="bg-white border border-gray-200 hover:shadow-lg transition-shadow cursor-pointer"
                      onClick={() => handleNavigation("aop")}>
                  <CardContent className="flex flex-col items-center justify-center py-8">
                    <Target className="w-12 h-12 text-blue-600 mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Manage AOP</h3>
                    <p className="text-sm text-gray-600 text-center mb-4">
                      Review and manage Annual Operating Plan allocations
                    </p>
                    <Button variant="outline" className="w-full">
                      View AOP
                    </Button>
                  </CardContent>
                </Card>

                <Card className="bg-white border border-gray-200 hover:shadow-lg transition-shadow cursor-pointer"
                      onClick={() => handleNavigation("proposals")}>
                  <CardContent className="flex flex-col items-center justify-center py-8">
                    <FileText className="w-12 h-12 text-purple-600 mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Review Proposals</h3>
                    <p className="text-sm text-gray-600 text-center mb-4">
                      Review pending CapEx proposals and requests
                    </p>
                    <Button variant="outline" className="w-full">
                      View Proposals
                    </Button>
                  </CardContent>
                </Card>

                <Card className="bg-white border border-gray-200 hover:shadow-lg transition-shadow cursor-pointer"
                      onClick={() => handleNavigation("projects")}>
                  <CardContent className="flex flex-col items-center justify-center py-8">
                    <CheckCircle className="w-12 h-12 text-green-600 mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Track Projects</h3>
                    <p className="text-sm text-gray-600 text-center mb-4">
                      Monitor approved projects and their progress
                    </p>
                    <Button variant="outline" className="w-full">
                      View Projects
                    </Button>
                  </CardContent>
                </Card>

                <Card className="bg-white border border-gray-200 hover:shadow-lg transition-shadow cursor-pointer"
                      onClick={() => handleNavigation("workflows")}>
                  <CardContent className="flex flex-col items-center justify-center py-8">
                    <Workflow className="w-12 h-12 text-orange-600 mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Workflows</h3>
                    <p className="text-sm text-gray-600 text-center mb-4">
                      Manage approval flows and rule-based automation
                    </p>
                    <Button variant="outline" className="w-full">
                      Manage Workflows
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {/* Placeholder content for other sections */}
          {activeSection !== 'overview' && (
            <Card className="bg-white border border-gray-200">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  {activeSection === 'aop' && <Target className="w-8 h-8 text-gray-400" />}
                  {activeSection === 'proposals' && <FileText className="w-8 h-8 text-gray-400" />}
                  {activeSection === 'projects' && <CheckCircle className="w-8 h-8 text-gray-400" />}
                  {activeSection === 'workflows' && <Workflow className="w-8 h-8 text-gray-400" />}
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {navigationItems.find(item => item.id === activeSection)?.name}
                </h3>
                <p className="text-gray-600 mb-4">
                  This section will contain detailed {activeSection} management features.
                </p>
                <Button variant="outline">
                  Coming Soon
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
} 