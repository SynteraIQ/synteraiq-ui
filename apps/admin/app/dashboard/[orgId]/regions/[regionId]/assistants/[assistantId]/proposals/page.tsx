"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@synteraiq/design-system";
import { Button } from "@synteraiq/design-system";
import { Input } from "@synteraiq/design-system";
import { Badge } from "@synteraiq/design-system";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@synteraiq/design-system";
import { 
  Plus, 
  Search, 
  Filter, 
  FileText, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  Eye,
  Edit,
  MoreHorizontal,
  Calendar,
  DollarSign,
  User,
  Building,
  LayoutDashboard,
  Target,
  Workflow,
  Users,
  Settings
} from "lucide-react";
import { useOrgAssistant } from "../../../../../../../context/OrgAssistantContext";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

// Mock proposals data
const mockProposals = [
  { 
    id: '1', 
    title: 'New Terminal Expansion', 
    amount: 15000000, 
    status: 'Pending Review', 
    priority: 'High', 
    department: 'Infrastructure', 
    submittedBy: 'John Doe', 
    submittedDate: '2024-01-15', 
    description: 'Expansion of Terminal 3 to accommodate increased passenger traffic',
    category: 'Infrastructure',
    expectedROI: '15%',
    timeline: '18 months'
  },
  { 
    id: '2', 
    title: 'AI-Powered Security System', 
    amount: 8000000, 
    status: 'Under Review', 
    priority: 'Medium', 
    department: 'Technology', 
    submittedBy: 'Jane Smith', 
    submittedDate: '2024-01-20', 
    description: 'Implementation of advanced AI security monitoring system',
    category: 'Technology',
    expectedROI: '25%',
    timeline: '12 months'
  },
  { 
    id: '3', 
    title: 'Runway Maintenance', 
    amount: 5000000, 
    status: 'Approved', 
    priority: 'High', 
    department: 'Operations', 
    submittedBy: 'Mike Johnson', 
    submittedDate: '2024-01-10', 
    description: 'Critical runway maintenance and safety upgrades',
    category: 'Operations',
    expectedROI: '10%',
    timeline: '6 months'
  },
  { 
    id: '4', 
    title: 'Passenger Experience App', 
    amount: 3000000, 
    status: 'Rejected', 
    priority: 'Low', 
    department: 'Technology', 
    submittedBy: 'Sarah Wilson', 
    submittedDate: '2024-01-05', 
    description: 'Mobile app for enhanced passenger experience',
    category: 'Technology',
    expectedROI: '20%',
    timeline: '9 months'
  },
  { 
    id: '5', 
    title: 'Baggage Handling System', 
    amount: 12000000, 
    status: 'Pending Review', 
    priority: 'High', 
    department: 'Operations', 
    submittedBy: 'David Brown', 
    submittedDate: '2024-01-25', 
    description: 'Automated baggage handling system upgrade',
    category: 'Operations',
    expectedROI: '18%',
    timeline: '15 months'
  }
];

export default function ProposalsPage() {
  const { orgId, regionId, assistantId } = useParams();
  const router = useRouter();
  const { organizations, regions, assistants } = useOrgAssistant();
  const [currentOrg, setCurrentOrg] = useState<any>(null);
  const [currentRegion, setCurrentRegion] = useState<any>(null);
  const [currentAssistant, setCurrentAssistant] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [selectedPriority, setSelectedPriority] = useState("all");
  const [selectedDepartment, setSelectedDepartment] = useState("all");

  useEffect(() => {
    const org = organizations.find(o => o.id === orgId);
    const region = regions.find(r => r.id === regionId && r.orgId === orgId);
    const assistant = assistants.find(a => a.id === assistantId && a.regionId === regionId);
    setCurrentOrg(org);
    setCurrentRegion(region);
    setCurrentAssistant(assistant);
  }, [orgId, regionId, assistantId, organizations, regions, assistants]);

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

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Approved': return <CheckCircle className="w-4 h-4" />;
      case 'Pending Review': return <Clock className="w-4 h-4" />;
      case 'Under Review': return <AlertCircle className="w-4 h-4" />;
      case 'Rejected': return <XCircle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const filteredProposals = mockProposals.filter(proposal => {
    const matchesSearch = proposal.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         proposal.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         proposal.submittedBy.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = selectedStatus === "all" || proposal.status === selectedStatus;
    const matchesPriority = selectedPriority === "all" || proposal.priority === selectedPriority;
    const matchesDepartment = selectedDepartment === "all" || proposal.department === selectedDepartment;
    return matchesSearch && matchesStatus && matchesPriority && matchesDepartment;
  });

  const stats = {
    total: mockProposals.length,
    pending: mockProposals.filter(p => p.status === 'Pending Review').length,
    underReview: mockProposals.filter(p => p.status === 'Under Review').length,
    approved: mockProposals.filter(p => p.status === 'Approved').length,
    rejected: mockProposals.filter(p => p.status === 'Rejected').length,
    totalAmount: mockProposals.reduce((sum, p) => sum + p.amount, 0)
  };

  if (!currentOrg || !currentRegion || !currentAssistant) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
            <FileText className="w-8 h-8 text-gray-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Proposals Not Found</h2>
          <p className="text-gray-600 mb-4">The requested proposals could not be found.</p>
          <Button onClick={() => router.push(`/dashboard/${orgId}/regions/${regionId}/assistants/${assistantId}`)}>
            Back to Assistant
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
            <li>
              <button
                onClick={() => router.push(`/dashboard/${orgId}/regions/${regionId}/assistants/${assistantId}`)}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors text-gray-700 hover:bg-gray-100"
              >
                <LayoutDashboard className="w-5 h-5 text-gray-500" />
                <span className="font-medium">Overview</span>
              </button>
            </li>
            <li>
              <button
                onClick={() => router.push(`/dashboard/${orgId}/regions/${regionId}/assistants/${assistantId}/aop`)}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors text-gray-700 hover:bg-gray-100"
              >
                <Target className="w-5 h-5 text-gray-500" />
                <span className="font-medium">AOP Management</span>
              </button>
            </li>
            <li>
              <button
                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors bg-[#a259ff]/10 text-[#a259ff] border border-[#a259ff]/20"
              >
                <FileText className="w-5 h-5 text-[#a259ff]" />
                <span className="font-medium">Proposals</span>
              </button>
            </li>
            <li>
              <button
                onClick={() => router.push(`/dashboard/${orgId}/regions/${regionId}/assistants/${assistantId}/projects`)}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors text-gray-700 hover:bg-gray-100"
              >
                <CheckCircle className="w-5 h-5 text-gray-500" />
                <span className="font-medium">Approved Projects</span>
              </button>
            </li>
            <li>
              <button
                onClick={() => router.push(`/dashboard/${orgId}/regions/${regionId}/assistants/${assistantId}/workflows`)}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors text-gray-700 hover:bg-gray-100"
              >
                <Workflow className="w-5 h-5 text-gray-500" />
                <span className="font-medium">Workflows</span>
              </button>
            </li>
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
              <h1 className="text-2xl font-bold text-gray-900">Proposals</h1>
              <p className="text-gray-600">Manage CapEx proposals for {currentAssistant.name}</p>
            </div>
            <Button className="flex items-center gap-2 bg-[#a259ff] hover:bg-[#8b4dff]">
              <Plus className="w-4 h-4" />
              New Proposal
            </Button>
          </div>
        </div>

        {/* Content Area */}
        <div className="p-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
            <Card className="bg-white border border-gray-200 hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Proposals</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <FileText className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white border border-gray-200 hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Pending Review</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.pending}</p>
                  </div>
                  <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                    <Clock className="w-6 h-6 text-yellow-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white border border-gray-200 hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Under Review</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.underReview}</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <AlertCircle className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white border border-gray-200 hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Approved</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.approved}</p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <CheckCircle className="w-6 h-6 text-green-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white border border-gray-200 hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Value</p>
                    <p className="text-2xl font-bold text-gray-900">{formatCurrency(stats.totalAmount)}</p>
                  </div>
                  <div className="w-12 h-12 bg-[#a259ff]/10 rounded-lg flex items-center justify-center">
                    <DollarSign className="w-6 h-6 text-[#a259ff]" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Proposals Table */}
          <Card className="bg-white border border-gray-200 hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-[#a259ff]" />
                CapEx Proposals
              </CardTitle>
            </CardHeader>
            <CardContent>
              {/* Filters */}
              <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                      placeholder="Search proposals..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                  <SelectTrigger className="w-full sm:w-48">
                    <SelectValue placeholder="All Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="Pending Review">Pending Review</SelectItem>
                    <SelectItem value="Under Review">Under Review</SelectItem>
                    <SelectItem value="Approved">Approved</SelectItem>
                    <SelectItem value="Rejected">Rejected</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={selectedPriority} onValueChange={setSelectedPriority}>
                  <SelectTrigger className="w-full sm:w-48">
                    <SelectValue placeholder="All Priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Priority</SelectItem>
                    <SelectItem value="High">High</SelectItem>
                    <SelectItem value="Medium">Medium</SelectItem>
                    <SelectItem value="Low">Low</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
                  <SelectTrigger className="w-full sm:w-48">
                    <SelectValue placeholder="All Departments" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Departments</SelectItem>
                    <SelectItem value="Infrastructure">Infrastructure</SelectItem>
                    <SelectItem value="Technology">Technology</SelectItem>
                    <SelectItem value="Operations">Operations</SelectItem>
                    <SelectItem value="Maintenance">Maintenance</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Proposals Table */}
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Proposal</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Amount</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Status</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Priority</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Department</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Submitted By</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Date</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProposals.map((proposal) => (
                      <tr key={proposal.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-3 px-4">
                          <div>
                            <p className="font-medium text-gray-900">{proposal.title}</p>
                            <p className="text-sm text-gray-600 mt-1 line-clamp-2">{proposal.description.substring(0, 100)}...</p>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-medium text-gray-900">{formatCurrency(proposal.amount)}</span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            {getStatusIcon(proposal.status)}
                            <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(proposal.status)}`}>
                              {proposal.status}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-1 text-xs rounded-full ${getPriorityColor(proposal.priority)}`}>
                            {proposal.priority}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <Building className="w-4 h-4 text-gray-400" />
                            <span className="text-sm text-gray-600">{proposal.department}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <User className="w-4 h-4 text-gray-400" />
                            <span className="text-sm text-gray-600">{proposal.submittedBy}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-gray-400" />
                            <span className="text-sm text-gray-600">{proposal.submittedDate}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4">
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
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {filteredProposals.length === 0 && (
                <div className="text-center py-8">
                  <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No proposals found matching your criteria.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
} 