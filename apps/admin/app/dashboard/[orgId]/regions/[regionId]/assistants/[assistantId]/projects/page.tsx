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
  CheckCircle, 
  Clock, 
  TrendingUp, 
  AlertCircle,
  Eye,
  Edit,
  MoreHorizontal,
  Calendar,
  DollarSign,
  User,
  Building,
  Target,
  BarChart3,
  LayoutDashboard,
  FileText,
  Workflow,
  Users,
  Settings
} from "lucide-react";
import { useOrgAssistant } from "../../../../../../../context/OrgAssistantContext";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

// Mock approved projects data
const mockApprovedProjects = [
  { 
    id: '1', 
    title: 'Terminal 3 Expansion', 
    amount: 15000000, 
    progress: 75, 
    startDate: '2024-01-01', 
    endDate: '2024-12-31', 
    status: 'In Progress', 
    department: 'Infrastructure', 
    manager: 'John Doe',
    category: 'Infrastructure',
    spent: 11250000,
    remainingBudget: 3750000,
    milestones: [
      { id: '1', name: 'Foundation Complete', completed: true, date: '2024-03-15' },
      { id: '2', name: 'Structure Complete', completed: true, date: '2024-06-30' },
      { id: '3', name: 'Interior Work', completed: false, date: '2024-09-30' },
      { id: '4', name: 'Final Inspection', completed: false, date: '2024-12-15' }
    ]
  },
  { 
    id: '2', 
    title: 'Security System Upgrade', 
    amount: 8000000, 
    progress: 45, 
    startDate: '2024-02-01', 
    endDate: '2024-08-31', 
    status: 'In Progress', 
    department: 'Technology', 
    manager: 'Jane Smith',
    category: 'Technology',
    spent: 3600000,
    remainingBudget: 4400000,
    milestones: [
      { id: '1', name: 'System Design', completed: true, date: '2024-03-01' },
      { id: '2', name: 'Hardware Installation', completed: true, date: '2024-05-15' },
      { id: '3', name: 'Software Integration', completed: false, date: '2024-07-15' },
      { id: '4', name: 'Testing & Training', completed: false, date: '2024-08-15' }
    ]
  },
  { 
    id: '3', 
    title: 'Runway Maintenance', 
    amount: 5000000, 
    progress: 100, 
    startDate: '2024-01-15', 
    endDate: '2024-03-15', 
    status: 'Completed', 
    department: 'Operations', 
    manager: 'Mike Johnson',
    category: 'Operations',
    spent: 5000000,
    remainingBudget: 0,
    milestones: [
      { id: '1', name: 'Assessment Complete', completed: true, date: '2024-01-30' },
      { id: '2', name: 'Maintenance Work', completed: true, date: '2024-02-28' },
      { id: '3', name: 'Safety Inspection', completed: true, date: '2024-03-10' },
      { id: '4', name: 'Project Closure', completed: true, date: '2024-03-15' }
    ]
  },
  { 
    id: '4', 
    title: 'Baggage Handling System', 
    amount: 12000000, 
    progress: 20, 
    startDate: '2024-03-01', 
    endDate: '2025-02-28', 
    status: 'In Progress', 
    department: 'Operations', 
    manager: 'David Brown',
    category: 'Operations',
    spent: 2400000,
    remainingBudget: 9600000,
    milestones: [
      { id: '1', name: 'System Design', completed: true, date: '2024-04-15' },
      { id: '2', name: 'Equipment Procurement', completed: false, date: '2024-07-30' },
      { id: '3', name: 'Installation', completed: false, date: '2024-12-31' },
      { id: '4', name: 'Testing & Commissioning', completed: false, date: '2025-02-15' }
    ]
  }
];

export default function ApprovedProjectsPage() {
  const { orgId, regionId, assistantId } = useParams();
  const router = useRouter();
  const { organizations, regions, assistants } = useOrgAssistant();
  const [currentOrg, setCurrentOrg] = useState<any>(null);
  const [currentRegion, setCurrentRegion] = useState<any>(null);
  const [currentAssistant, setCurrentAssistant] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("all");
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
      case 'Completed': return 'bg-green-100 text-green-700';
      case 'In Progress': return 'bg-blue-100 text-blue-700';
      case 'On Hold': return 'bg-yellow-100 text-yellow-700';
      case 'Delayed': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getProgressColor = (progress: number) => {
    if (progress >= 80) return 'bg-green-500';
    if (progress >= 60) return 'bg-blue-500';
    if (progress >= 40) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const filteredProjects = mockApprovedProjects.filter(project => {
    const matchesSearch = project.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         project.manager.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = selectedStatus === "all" || project.status === selectedStatus;
    const matchesDepartment = selectedDepartment === "all" || project.department === selectedDepartment;
    return matchesSearch && matchesStatus && matchesDepartment;
  });

  const stats = {
    total: mockApprovedProjects.length,
    inProgress: mockApprovedProjects.filter(p => p.status === 'In Progress').length,
    completed: mockApprovedProjects.filter(p => p.status === 'Completed').length,
    onHold: mockApprovedProjects.filter(p => p.status === 'On Hold').length,
    totalBudget: mockApprovedProjects.reduce((sum, p) => sum + p.amount, 0),
    totalSpent: mockApprovedProjects.reduce((sum, p) => sum + p.spent, 0),
    averageProgress: Math.round(mockApprovedProjects.reduce((sum, p) => sum + p.progress, 0) / mockApprovedProjects.length)
  };

  if (!currentOrg || !currentRegion || !currentAssistant) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-gray-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Projects Not Found</h2>
          <p className="text-gray-600 mb-4">The requested projects could not be found.</p>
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
                onClick={() => router.push(`/dashboard/${orgId}/regions/${regionId}/assistants/${assistantId}/proposals`)}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors text-gray-700 hover:bg-gray-100"
              >
                <FileText className="w-5 h-5 text-gray-500" />
                <span className="font-medium">Proposals</span>
              </button>
            </li>
            <li>
              <button
                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors bg-[#a259ff]/10 text-[#a259ff] border border-[#a259ff]/20"
              >
                <CheckCircle className="w-5 h-5 text-[#a259ff]" />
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
              <h1 className="text-2xl font-bold text-gray-900">Approved Projects</h1>
              <p className="text-gray-600">Track approved CapEx projects for {currentAssistant.name}</p>
            </div>
            <Button className="flex items-center gap-2 bg-[#a259ff] hover:bg-[#8b4dff]">
              <Plus className="w-4 h-4" />
              New Project
            </Button>
          </div>
        </div>

        {/* Content Area */}
        <div className="p-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card className="bg-white border border-gray-200 hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Projects</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Target className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white border border-gray-200 hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Budget</p>
                    <p className="text-2xl font-bold text-gray-900">{formatCurrency(stats.totalBudget)}</p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <DollarSign className="w-6 h-6 text-green-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white border border-gray-200 hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Spent</p>
                    <p className="text-2xl font-bold text-gray-900">{formatCurrency(stats.totalSpent)}</p>
                  </div>
                  <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-orange-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white border border-gray-200 hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Avg Progress</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.averageProgress}%</p>
                  </div>
                  <div className="w-12 h-12 bg-[#a259ff]/10 rounded-lg flex items-center justify-center">
                    <BarChart3 className="w-6 h-6 text-[#a259ff]" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Projects Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {filteredProjects.map((project) => (
              <Card key={project.id} className="bg-white border border-gray-200 hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg font-semibold text-gray-900 mb-2">{project.title}</CardTitle>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <Building className="w-4 h-4" />
                          <span>{project.department}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <User className="w-4 h-4" />
                          <span>{project.manager}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(project.status)}`}>
                        {project.status}
                      </span>
                      <Button variant="ghost" size="sm">
                        <MoreHorizontal className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {/* Budget Info */}
                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="text-gray-600">Budget</p>
                        <p className="font-semibold text-gray-900">{formatCurrency(project.amount)}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Spent</p>
                        <p className="font-semibold text-gray-900">{formatCurrency(project.spent)}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Remaining</p>
                        <p className="font-semibold text-gray-900">{formatCurrency(project.remainingBudget)}</p>
                      </div>
                    </div>

                    {/* Progress */}
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-gray-600">Progress</span>
                        <span className="font-medium text-gray-900">{project.progress}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full ${getProgressColor(project.progress)}`}
                          style={{ width: `${project.progress}%` }}
                        />
                      </div>
                    </div>

                    {/* Timeline */}
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Calendar className="w-4 h-4" />
                      <span>{project.startDate} - {project.endDate}</span>
                    </div>

                    {/* Milestones */}
                    <div>
                      <p className="text-sm font-medium text-gray-900 mb-2">Key Milestones</p>
                      <div className="space-y-1">
                        {project.milestones.slice(0, 3).map((milestone) => (
                          <div key={milestone.id} className="flex items-center gap-2 text-sm">
                            <div className={`w-2 h-2 rounded-full ${milestone.completed ? 'bg-green-500' : 'bg-gray-300'}`} />
                            <span className={`${milestone.completed ? 'text-gray-900' : 'text-gray-600'}`}>
                              {milestone.name}
                            </span>
                            {milestone.completed && (
                              <span className="text-xs text-gray-500">({milestone.date})</span>
                            )}
                          </div>
                        ))}
                        {project.milestones.length > 3 && (
                          <p className="text-xs text-gray-500">+{project.milestones.length - 3} more milestones</p>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 pt-2">
                      <Button variant="outline" size="sm" className="flex-1">
                        <Eye className="w-4 h-4 mr-1" />
                        View Details
                      </Button>
                      <Button variant="outline" size="sm" className="flex-1">
                        <Edit className="w-4 h-4 mr-1" />
                        Update
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {filteredProjects.length === 0 && (
            <Card className="bg-white border border-gray-200">
              <CardContent className="text-center py-12">
                <CheckCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No projects found matching your criteria.</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
} 