"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@ui/card";
import { Button } from "@ui/button";
import { Badge } from "@ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@ui/tabs";
import { 
  Bot, ArrowLeft, Settings, Users, Edit, Play, Pause, Activity, 
  MessageSquare, BarChart3, FileText, Upload, CheckCircle, Clock, 
  AlertCircle, TrendingUp, DollarSign, Calendar, Filter, Search,
  Plus, Download, Eye, MoreHorizontal, Star, Target, PieChart, Workflow
} from "lucide-react";
import { useOrgAssistant } from "../../../../context/OrgAssistantContext";
import { useParams, useRouter } from "next/navigation";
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

export default function CapExAssistantDashboard() {
  const { orgId, assistantId } = useParams();
  const router = useRouter();
  const { organizations, assistants } = useOrgAssistant();
  const [currentOrg, setCurrentOrg] = useState<any>(null);
  const [currentAssistant, setCurrentAssistant] = useState<any>(null);
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    const org = organizations.find(o => o.id === orgId);
    const assistant = assistants.find(a => a.id === assistantId && a.orgId === orgId);
    setCurrentOrg(org);
    setCurrentAssistant(assistant);
  }, [orgId, assistantId, organizations, assistants]);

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
    <div className="min-h-screen bg-gray-50 relative">
      {/* Header */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => router.push(`/dashboard/${orgId}/assistants`)}
              className="p-2"
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <Bot className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{currentAssistant.name}</h1>
              <p className="text-gray-600">{currentOrg.name} • CapEx Management Assistant</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline">
              <Settings className="w-4 h-4 mr-2" />
              Settings
            </Button>
            <Button 
              variant="outline"
              onClick={() => router.push(`/dashboard/${orgId}/assistants/${assistantId}/workflows`)}
            >
              <Workflow className="w-4 h-4 mr-2" />
              Workflows
            </Button>
            <Button className="bg-purple-600 hover:bg-purple-700">
              <Users className="w-4 h-4 mr-2" />
              Manage Users
            </Button>
          </div>
        </div>

        {/* Status Banner */}
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 rounded-full bg-green-500" />
              <span className="font-medium text-green-800">
                Status: Active • Ready to assist with CapEx management
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="bg-green-100 text-green-700">
                <Activity className="w-3 h-3 mr-1" />
                Online
              </Badge>
            </div>
          </div>
        </div>

        {/* Main Content Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 bg-white border border-gray-200">
            <TabsTrigger value="overview" className="data-[state=active]:bg-purple-100 data-[state=active]:text-purple-700">
              <BarChart3 className="w-4 h-4 mr-2" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="aop" className="data-[state=active]:bg-purple-100 data-[state=active]:text-purple-700">
              <Target className="w-4 h-4 mr-2" />
              AOP Management
            </TabsTrigger>
            <TabsTrigger value="proposals" className="data-[state=active]:bg-purple-100 data-[state=active]:text-purple-700">
              <FileText className="w-4 h-4 mr-2" />
              Proposals
            </TabsTrigger>
            <TabsTrigger value="projects" className="data-[state=active]:bg-purple-100 data-[state=active]:text-purple-700">
              <CheckCircle className="w-4 h-4 mr-2" />
              Approved Projects
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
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
                    onClick={() => setActiveTab("aop")}>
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
                    onClick={() => setActiveTab("proposals")}>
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
                    onClick={() => setActiveTab("projects")}>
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
                    onClick={() => router.push(`/dashboard/${orgId}/assistants/${assistantId}/workflows`)}>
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
          </TabsContent>

          {/* AOP Management Tab */}
          <TabsContent value="aop" className="space-y-6">
            <Card className="bg-white border border-gray-200">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Target className="w-5 h-5 text-blue-600" />
                    Annual Operating Plan (AOP) Management
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm">
                      <Upload className="w-4 h-4 mr-2" />
                      Import AOP
                    </Button>
                    <Button variant="outline" size="sm">
                      <Download className="w-4 h-4 mr-2" />
                      Export
                    </Button>
                    <Button size="sm">
                      <Plus className="w-4 h-4 mr-2" />
                      Add Category
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {/* Budget Summary */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-gray-50 rounded-lg">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">{formatCurrency(mockAOPData.totalBudget)}</div>
                      <div className="text-sm text-gray-600">Total Budget</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">{formatCurrency(mockAOPData.allocatedBudget)}</div>
                      <div className="text-sm text-gray-600">Allocated</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-orange-600">{formatCurrency(mockAOPData.remainingBudget)}</div>
                      <div className="text-sm text-gray-600">Remaining</div>
                    </div>
                  </div>

                  {/* Categories Table */}
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-gray-200">
                          <th className="text-left py-3 px-4 font-medium text-gray-900">Category</th>
                          <th className="text-right py-3 px-4 font-medium text-gray-900">Budget</th>
                          <th className="text-right py-3 px-4 font-medium text-gray-900">Spent</th>
                          <th className="text-right py-3 px-4 font-medium text-gray-900">Remaining</th>
                          <th className="text-right py-3 px-4 font-medium text-gray-900">Utilization</th>
                          <th className="text-center py-3 px-4 font-medium text-gray-900">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {mockAOPData.categories.map((category, index) => (
                          <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-3">
                                <div className={`w-3 h-3 rounded ${category.color}`} />
                                <span className="font-medium text-gray-900">{category.name}</span>
                              </div>
                            </td>
                            <td className="text-right py-3 px-4 font-medium text-gray-900">
                              {formatCurrency(category.budget)}
                            </td>
                            <td className="text-right py-3 px-4 text-gray-600">
                              {formatCurrency(category.spent)}
                            </td>
                            <td className="text-right py-3 px-4 text-gray-600">
                              {formatCurrency(category.budget - category.spent)}
                            </td>
                            <td className="text-right py-3 px-4">
                              <div className="flex items-center justify-end gap-2">
                                <div className="w-16 bg-gray-200 rounded-full h-2">
                                  <div 
                                    className={`h-2 rounded-full ${category.color.replace('bg-', 'bg-')}`}
                                    style={{ width: `${(category.spent / category.budget) * 100}%` }}
                                  />
                                </div>
                                <span className="text-sm text-gray-600">
                                  {Math.round((category.spent / category.budget) * 100)}%
                                </span>
                              </div>
                            </td>
                            <td className="text-center py-3 px-4">
                              <Button variant="ghost" size="sm">
                                <Edit className="w-4 h-4" />
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Proposals Tab */}
          <TabsContent value="proposals" className="space-y-6">
            <Card className="bg-white border border-gray-200">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-purple-600" />
                    CapEx Proposals
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search proposals..."
                        className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      />
                    </div>
                    <Button variant="outline" size="sm">
                      <Filter className="w-4 h-4 mr-2" />
                      Filter
                    </Button>
                    <Button size="sm">
                      <Plus className="w-4 h-4 mr-2" />
                      New Proposal
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockProposals.map((proposal) => (
                    <div key={proposal.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-lg font-semibold text-gray-900">{proposal.title}</h3>
                            <Badge className={getStatusColor(proposal.status)}>
                              {proposal.status}
                            </Badge>
                            <Badge className={getPriorityColor(proposal.priority)}>
                              {proposal.priority}
                            </Badge>
                          </div>
                          <p className="text-gray-600 mb-3">{proposal.description}</p>
                          <div className="flex items-center gap-6 text-sm text-gray-500">
                            <span>Amount: <span className="font-medium text-gray-900">{formatCurrency(proposal.amount)}</span></span>
                            <span>Department: <span className="font-medium text-gray-900">{proposal.department}</span></span>
                            <span>Submitted by: <span className="font-medium text-gray-900">{proposal.submittedBy}</span></span>
                            <span>Date: <span className="font-medium text-gray-900">{proposal.submittedDate}</span></span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button variant="ghost" size="sm">
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Approved Projects Tab */}
          <TabsContent value="projects" className="space-y-6">
            <Card className="bg-white border border-gray-200">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    Approved Projects
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm">
                      <Download className="w-4 h-4 mr-2" />
                      Export Report
                    </Button>
                    <Button size="sm">
                      <Plus className="w-4 h-4 mr-2" />
                      New Project
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockApprovedProjects.map((project) => (
                    <div key={project.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-lg font-semibold text-gray-900">{project.title}</h3>
                            <Badge className={getStatusColor(project.status)}>
                              {project.status}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-6 text-sm text-gray-500 mb-3">
                            <span>Amount: <span className="font-medium text-gray-900">{formatCurrency(project.amount)}</span></span>
                            <span>Department: <span className="font-medium text-gray-900">{project.department}</span></span>
                            <span>Manager: <span className="font-medium text-gray-900">{project.manager}</span></span>
                            <span>Timeline: <span className="font-medium text-gray-900">{project.startDate} - {project.endDate}</span></span>
                          </div>
                          <div className="mb-3">
                            <div className="flex items-center justify-between text-sm text-gray-600 mb-1">
                              <span>Progress</span>
                              <span>{project.progress}%</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div 
                                className={`h-2 rounded-full ${
                                  project.progress === 100 ? 'bg-green-500' : 
                                  project.progress > 50 ? 'bg-blue-500' : 'bg-yellow-500'
                                }`}
                                style={{ width: `${project.progress}%` }}
                              />
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button variant="ghost" size="sm">
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
} 