"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@synteraiq/design-system";
import { Button } from "@synteraiq/design-system";
import { Input } from "@synteraiq/design-system";
import { Label } from "@synteraiq/design-system";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@synteraiq/design-system";
import { Badge } from "@synteraiq/design-system";
import { 
  Upload, 
  Download, 
  Plus, 
  Edit, 
  Trash2, 
  Search, 
  Filter, 
  DollarSign,
  TrendingUp,
  PieChart,
  BarChart3,
  Calendar,
  Target,
  AlertCircle,
  CheckCircle,
  Clock,
  Eye,
  MoreHorizontal,
  LayoutDashboard,
  FileText,
  Workflow,
  Users,
  Settings,
  ChevronRight,
  ArrowUpRight,
  ArrowDownRight,
  Sparkles,
  Zap,
  Shield,
  Globe,
  Building2,
  FileSpreadsheet,
  RefreshCw,
  Info,
  Activity
} from "lucide-react";
import { useOrgAssistant } from "../../../../../../../context/OrgAssistantContext";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { aopApi, AOPProject, AOPStats, handleApiError } from "../../../../../../../../lib/api";

// Remove mock data and replace with real data fetching
export default function AOPManagementPage() {
  const { orgId, regionId, assistantId } = useParams();
  const router = useRouter();
  const { organizations, regions, assistants } = useOrgAssistant();
  const [currentOrg, setCurrentOrg] = useState<any>(null);
  const [currentRegion, setCurrentRegion] = useState<any>(null);
  const [currentAssistant, setCurrentAssistant] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [selectedPriority, setSelectedPriority] = useState("all");
  const [viewMode, setViewMode] = useState<"grid" | "table">("table");
  const [isLoading, setIsLoading] = useState(false);
  
  // Real data state
  const [aopProjects, setAopProjects] = useState<AOPProject[]>([]);
  const [aopStats, setAopStats] = useState<AOPStats | null>(null);
  const [departments, setDepartments] = useState<string[]>([]);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    const org = organizations.find(o => o.id === orgId);
    const region = regions.find(r => r.id === regionId && r.orgId === orgId);
    const assistant = assistants.find(a => a.id === assistantId && a.regionId === regionId);
    setCurrentOrg(org);
    setCurrentRegion(region);
    setCurrentAssistant(assistant);
  }, [orgId, regionId, assistantId, organizations, regions, assistants]);

  // Load AOP data
  useEffect(() => {
    const loadAOPData = async () => {
      setIsLoading(true);
      setError("");
      
      try {
        // Load stats, projects, and departments in parallel
        const [statsResponse, projectsResponse, departmentsResponse] = await Promise.all([
          aopApi.getStats(),
          aopApi.getProjects(),
          aopApi.getDepartments()
        ]);

        if (statsResponse.success) {
          setAopStats(statsResponse.stats);
        }

        if (projectsResponse.success) {
          setAopProjects(projectsResponse.projects);
        }

        if (departmentsResponse.success) {
          setDepartments(departmentsResponse.departments);
        }
      } catch (err) {
        const errorMessage = handleApiError(err);
        setError(errorMessage);
        console.error('Failed to load AOP data:', err);
      } finally {
        setIsLoading(false);
      }
    };

    if (currentOrg && currentRegion && currentAssistant) {
      loadAOPData();
    }
  }, [currentOrg, currentRegion, currentAssistant]);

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
      case 'Active': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'In Progress': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'Completed': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'On Hold': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'High': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      case 'Medium': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'Low': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'High': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      case 'Medium': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'Low': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const filteredProjects = aopProjects.filter(project => {
    const matchesSearch = project.project_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (project.description && project.description.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = selectedCategory === "all" || project.department === selectedCategory;
    const matchesStatus = selectedStatus === "all" || 
                         (selectedStatus === "active" && project.is_active) ||
                         (selectedStatus === "inactive" && !project.is_active);
    const matchesPriority = selectedPriority === "all" || project.priority === selectedPriority;
    return matchesSearch && matchesCategory && matchesStatus && matchesPriority;
  });

  const handleRefresh = async () => {
    setIsLoading(true);
    setError("");
    
    try {
      const [statsResponse, projectsResponse] = await Promise.all([
        aopApi.getStats(),
        aopApi.getProjects()
      ]);

      if (statsResponse.success) {
        setAopStats(statsResponse.stats);
      }

      if (projectsResponse.success) {
        setAopProjects(projectsResponse.projects);
      }
    } catch (err) {
      const errorMessage = handleApiError(err);
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  if (!currentOrg || !currentRegion || !currentAssistant) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
            <Target className="w-8 h-8 text-muted-foreground" />
          </div>
          <h2 className="text-2xl font-bold mb-2">AOP Not Found</h2>
          <p className="text-muted-foreground mb-4">The requested AOP could not be found.</p>
          <Button onClick={() => router.push(`/dashboard/${orgId}/regions/${regionId}/assistants/${assistantId}`)}>
            Back to Assistant
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex">
      {/* Enhanced Sidebar Navigation */}
      <div className="w-64 bg-card border-r border-border flex flex-col">
        {/* Navigation */}
        <nav className="flex-1 p-4">
          <ul className="space-y-2">
            <li>
              <button
                onClick={() => router.push(`/dashboard/${orgId}/regions/${regionId}/assistants/${assistantId}`)}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              >
                <LayoutDashboard className="w-5 h-5" />
                <span className="font-medium">Overview</span>
              </button>
            </li>
            <li>
              <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors bg-[#a259ff]/10 text-[#a259ff] border border-[#a259ff]/20">
                <Target className="w-5 h-5" />
                <span className="font-medium">AOP Management</span>
              </button>
            </li>
            <li>
              <button
                onClick={() => router.push(`/dashboard/${orgId}/regions/${regionId}/assistants/${assistantId}/proposals`)}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              >
                <FileText className="w-5 h-5" />
                <span className="font-medium">Proposals</span>
              </button>
            </li>
            <li>
              <button
                onClick={() => router.push(`/dashboard/${orgId}/regions/${regionId}/assistants/${assistantId}/projects`)}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              >
                <CheckCircle className="w-5 h-5" />
                <span className="font-medium">Approved Projects</span>
              </button>
            </li>
            <li>
              <button
                onClick={() => router.push(`/dashboard/${orgId}/regions/${regionId}/assistants/${assistantId}/workflows`)}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              >
                <Workflow className="w-5 h-5" />
                <span className="font-medium">Workflows</span>
              </button>
            </li>
          </ul>
        </nav>

        {/* Footer Actions */}
        <div className="p-4 border-t border-border">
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
        {/* Enhanced Header */}
        <div className="bg-card border-b border-border px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">AOP Management</h1>
              <p className="text-muted-foreground mt-1">
                Manage Annual Operating Plan for {currentAssistant.name}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleRefresh}
                disabled={isLoading}
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
              <Button variant="outline" size="sm" className="flex items-center gap-2">
                <Download className="w-4 h-4" />
                Export AOP
              </Button>
              <Button size="sm" className="flex items-center gap-2 bg-[#a259ff] hover:bg-[#8b4dff]">
                <Upload className="w-4 h-4" />
                Upload AOP
              </Button>
            </div>
          </div>
        </div>

        {/* Content Area */}
        <div className="p-6 space-y-6">
          {/* Error Display */}
          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
              <div className="flex items-center">
                <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 mr-2" />
                <p className="text-red-800 dark:text-red-200">{error}</p>
              </div>
            </div>
          )}

          {/* Enhanced Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="bg-card border border-border hover:shadow-lg transition-all duration-200 hover:scale-105">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Total Budget</p>
                    <p className="text-2xl font-bold text-foreground">
                      {aopStats ? formatCurrency(aopStats.total_budget) : '$0'}
                    </p>
                    <div className="flex items-center mt-1">
                      <ArrowUpRight className="w-4 h-4 text-green-600 mr-1" />
                      <span className="text-sm text-green-600">+12.5%</span>
                    </div>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
                    <DollarSign className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card border border-border hover:shadow-lg transition-all duration-200 hover:scale-105">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Total Projects</p>
                    <p className="text-2xl font-bold text-foreground">
                      {aopStats ? aopStats.total_projects : 0}
                    </p>
                    <div className="flex items-center mt-1">
                      <ArrowUpRight className="w-4 h-4 text-green-600 mr-1" />
                      <span className="text-sm text-green-600">+8.2%</span>
                    </div>
                  </div>
                  <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-green-600 dark:text-green-400" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card border border-border hover:shadow-lg transition-all duration-200 hover:scale-105">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Active Projects</p>
                    <p className="text-2xl font-bold text-foreground">
                      {aopStats ? aopStats.active_projects : 0}
                    </p>
                    <div className="flex items-center mt-1">
                      <ArrowDownRight className="w-4 h-4 text-orange-600 mr-1" />
                      <span className="text-sm text-orange-600">-2.1%</span>
                    </div>
                  </div>
                  <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900 rounded-lg flex items-center justify-center">
                    <PieChart className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card border border-border hover:shadow-lg transition-all duration-200 hover:scale-105">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Efficiency Score</p>
                    <p className="text-2xl font-bold text-foreground">85%</p>
                    <div className="flex items-center mt-1">
                      <Sparkles className="w-4 h-4 text-[#a259ff] mr-1" />
                      <span className="text-sm text-[#a259ff]">Excellent</span>
                    </div>
                  </div>
                  <div className="w-12 h-12 bg-[#a259ff]/10 rounded-lg flex items-center justify-center">
                    <BarChart3 className="w-6 h-6 text-[#a259ff]" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Enhanced Projects Section */}
          <Card className="bg-card border border-border hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Target className="w-5 h-5 text-[#a259ff]" />
                  AOP Projects
                </CardTitle>
                <div className="flex items-center gap-2">
                  <Button 
                    variant={viewMode === "grid" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setViewMode("grid")}
                  >
                    Grid
                  </Button>
                  <Button 
                    variant={viewMode === "table" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setViewMode("table")}
                  >
                    Table
                  </Button>
                  <Button className="flex items-center gap-2 bg-[#a259ff] hover:bg-[#8b4dff]">
                    <Plus className="w-4 h-4" />
                    Add Project
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {/* Enhanced Filters */}
              <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                    <Input
                      placeholder="Search projects..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger className="w-full sm:w-48">
                    <SelectValue placeholder="All Departments" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Departments</SelectItem>
                    {departments.map((dept) => (
                      <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                  <SelectTrigger className="w-full sm:w-48">
                    <SelectValue placeholder="All Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={selectedPriority} onValueChange={setSelectedPriority}>
                  <SelectTrigger className="w-full sm:w-48">
                    <SelectValue placeholder="All Priorities" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Priorities</SelectItem>
                    <SelectItem value="High">High</SelectItem>
                    <SelectItem value="Medium">Medium</SelectItem>
                    <SelectItem value="Low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Loading State */}
              {isLoading && (
                <div className="text-center py-12">
                  <RefreshCw className="w-8 h-8 text-muted-foreground mx-auto mb-4 animate-spin" />
                  <p className="text-muted-foreground">Loading AOP projects...</p>
                </div>
              )}

              {/* Projects Display */}
              {!isLoading && viewMode === "table" ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left py-3 px-4 font-semibold text-foreground">Project Name</th>
                        <th className="text-left py-3 px-4 font-semibold text-foreground">Department</th>
                        <th className="text-left py-3 px-4 font-semibold text-foreground">Budget</th>
                        <th className="text-left py-3 px-4 font-semibold text-foreground">Type</th>
                        <th className="text-left py-3 px-4 font-semibold text-foreground">Status</th>
                        <th className="text-left py-3 px-4 font-semibold text-foreground">Priority</th>
                        <th className="text-left py-3 px-4 font-semibold text-foreground">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredProjects.map((project) => (
                        <tr key={project.id} className="border-b border-border/50 hover:bg-muted/50 transition-colors">
                          <td className="py-3 px-4">
                            <div>
                              <p className="font-medium text-foreground">{project.project_name}</p>
                              {project.description && (
                                <p className="text-sm text-muted-foreground">{project.description}</p>
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <span className="text-sm text-muted-foreground">{project.department}</span>
                          </td>
                          <td className="py-3 px-4">
                            <span className="font-medium text-foreground">{formatCurrency(project.budget_amount)}</span>
                          </td>
                          <td className="py-3 px-4">
                            <span className="text-sm text-muted-foreground">{project.project_type || 'N/A'}</span>
                          </td>
                          <td className="py-3 px-4">
                            <Badge className={getStatusColor(project.is_active ? 'Active' : 'Inactive')}>
                              {project.is_active ? 'Active' : 'Inactive'}
                            </Badge>
                          </td>
                          <td className="py-3 px-4">
                            <Badge className={getPriorityColor(project.priority || 'Medium')}>
                              {project.priority || 'Medium'}
                            </Badge>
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
              ) : !isLoading && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredProjects.map((project) => (
                    <Card key={project.id} className="hover:shadow-lg transition-all duration-200 hover:scale-105">
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div>
                            <CardTitle className="text-lg font-semibold">{project.project_name}</CardTitle>
                            <p className="text-sm text-muted-foreground mt-1">{project.department}</p>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Badge className={getStatusColor(project.is_active ? 'Active' : 'Inactive')}>
                              {project.is_active ? 'Active' : 'Inactive'}
                            </Badge>
                            <Button variant="ghost" size="sm">
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="pt-0">
                        <div className="space-y-4">
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Budget:</span>
                            <span className="font-medium">{formatCurrency(project.budget_amount)}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Type:</span>
                            <span className="font-medium">{project.project_type || 'N/A'}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <Badge className={getPriorityColor(project.priority || 'Medium')}>
                              {project.priority || 'Medium'}
                            </Badge>
                          </div>
                          {project.description && (
                            <p className="text-sm text-muted-foreground line-clamp-2">
                              {project.description}
                            </p>
                          )}
                          <div className="flex items-center space-x-2 pt-2 border-t border-border">
                            <Button variant="outline" size="sm" className="flex-1">
                              <Eye className="w-4 h-4 mr-1" />
                              View
                            </Button>
                            <Button variant="outline" size="sm" className="flex-1">
                              <Edit className="w-4 h-4 mr-1" />
                              Edit
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}

              {!isLoading && filteredProjects.length === 0 && (
                <div className="text-center py-12">
                  <Target className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">No projects found</h3>
                  <p className="text-muted-foreground mb-4">
                    {searchTerm || selectedCategory !== "all" || selectedStatus !== "all" || selectedPriority !== "all"
                      ? "Try adjusting your search or filters"
                      : "Get started by creating your first project"
                    }
                  </p>
                  {!searchTerm && selectedCategory === "all" && selectedStatus === "all" && selectedPriority === "all" && (
                    <Button className="bg-[#a259ff] hover:bg-[#8b4dff]">
                      <Plus className="w-4 h-4 mr-2" />
                      Create Project
                    </Button>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
} 