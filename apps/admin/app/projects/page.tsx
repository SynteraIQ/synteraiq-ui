'use client';

import { useState, useEffect } from 'react';
import { Button } from '@ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@ui/card';
import { Input } from '@ui/input';
import { 
  FolderKanban, 
  Plus, 
  Search, 
  Filter, 
  MoreHorizontal, 
  Eye, 
  Edit, 
  Calendar,
  DollarSign,
  Users,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Clock,
  ArrowUpRight,
  List,
  Grid3X3,
  Database,
  Bug,
  RefreshCw,
  Trash2
} from 'lucide-react';
import { projectService, type Project, type ProjectStats, type PaginationResponse } from '../../lib/project-service';
import { testAllEndpoints, quickApiStatus, type ApiTestResult } from '../../lib/api-utils';
import { clearAuthToken } from '../../lib/auth-helper';


const statusColors = {
  draft: 'bg-gray-100 text-gray-800',
  pending: 'bg-yellow-100 text-yellow-800',
  approved: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
  in_progress: 'bg-blue-100 text-blue-800',
  completed: 'bg-purple-100 text-purple-800'
};

const priorityColors = {
  low: 'bg-gray-100 text-gray-800',
  medium: 'bg-blue-100 text-blue-800',
  high: 'bg-orange-100 text-orange-800',
  critical: 'bg-red-100 text-red-800'
};

const statusIcons = {
  draft: Clock,
  pending: AlertCircle,
  approved: CheckCircle,
  rejected: AlertCircle,
  in_progress: TrendingUp,
  completed: CheckCircle
};

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [stats, setStats] = useState<ProjectStats | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [departmentFilter, setDepartmentFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [isLoading, setIsLoading] = useState(true);
  const [showDebugPanel, setShowDebugPanel] = useState(false);
  const [apiTestResults, setApiTestResults] = useState<any>(null);
  const [isTestingApi, setIsTestingApi] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  
  // API mode toggle
  const [apiMode, setApiMode] = useState(false);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(12);
  const [paginationData, setPaginationData] = useState<PaginationResponse<Project> | null>(null);

  // Load projects and stats on component mount
  useEffect(() => {
    loadProjects();
    loadStats();
  }, []);

  // Load projects with pagination
  const loadProjects = async () => {
    try {
      setAuthError(null);
      setIsLoading(true);
      
      const response = await projectService.getProjectsPaginated({
        page: currentPage,
        page_size: itemsPerPage,
        search: searchTerm || undefined,
        sort_by: 'created_at',
        sort_order: 'desc'
      });
      
      setProjects(response.items);
      setPaginationData(response);
    } catch (error: any) {
      console.error('Error loading projects:', error);
      if (error.message?.includes('Authentication failed')) {
        setAuthError(error.message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Load stats
  const loadStats = async () => {
    try {
      const statsData = await projectService.getProjectStats();
      setStats(statsData);
    } catch (error: any) {
      console.error('Error loading stats:', error);
    }
  };

  // Reload projects when pagination or filters change
  useEffect(() => {
    loadProjects();
  }, [currentPage, itemsPerPage, searchTerm]);

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter, priorityFilter, departmentFilter]);

  // Handle page change
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Handle items per page change
  const handleItemsPerPageChange = (newItemsPerPage: number) => {
    setItemsPerPage(newItemsPerPage);
    setCurrentPage(1); // Reset to first page
  };

  // Generate page numbers for pagination
  const getPageNumbers = () => {
    if (!paginationData) return [];
    
    const pages = [];
    const maxVisiblePages = 5;
    const totalPages = paginationData.total_pages;
    
    if (totalPages <= maxVisiblePages) {
      // Show all pages if total is small
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Show pages around current page with ellipsis
      if (currentPage <= 3) {
        // Near the beginning
        for (let i = 1; i <= 4; i++) {
          pages.push(i);
        }
        pages.push('...');
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        // Near the end
        pages.push(1);
        pages.push('...');
        for (let i = totalPages - 3; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        // In the middle
        pages.push(1);
        pages.push('...');
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          pages.push(i);
        }
        pages.push('...');
        pages.push(totalPages);
      }
    }
    
    return pages;
  };

  // Handle go to page input
  const [goToPageInput, setGoToPageInput] = useState('');
  
  const handleGoToPage = () => {
    const page = parseInt(goToPageInput);
    if (page >= 1 && page <= (paginationData?.total_pages || 1)) {
      handlePageChange(page);
      setGoToPageInput('');
    }
  };

  const getStatusIcon = (status: Project['status']) => {
    const Icon = statusIcons[status];
    return <Icon className="h-4 w-4" />;
  };

  const formatCurrency = (amount: number) => {
    return projectService.formatCurrency(amount);
  };

  const getBudgetUtilization = (budget: number, spent: number) => {
    return projectService.getBudgetUtilization({ budget, spent } as Project);
  };

  const getBudgetUtilizationColor = (utilization: number) => {
    return projectService.getBudgetUtilizationColor(utilization);
  };

  const handleTestApi = async () => {
    setIsTestingApi(true);
    try {
      const results = await testAllEndpoints();
      setApiTestResults(results);
    } catch (error: any) {
      console.error('API test failed:', error);
      setApiTestResults({ error: error.message || 'Unknown error' });
    } finally {
      setIsTestingApi(false);
    }
  };

  const handleQuickStatusCheck = async () => {
    try {
      const status = await quickApiStatus();
      // setQuickStatus(status); // This state was removed
      // setApiStatus(status.isConnected ? 'connected' : 'disconnected'); // This state was removed
    } catch (error) {
      console.error('Quick status check failed:', error);
    }
  };

  // Grid View Component
  const GridView = ({ projects }: { projects: Project[] }) => (
    <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
      {projects.map((project) => {
        const utilization = getBudgetUtilization(project.budget, project.spent);
        const utilizationColor = getBudgetUtilizationColor(utilization);
        
        return (
          <Card key={project.id} className="bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="pb-2">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-sm font-semibold text-gray-900 mb-1">
                    {project.name}
                  </CardTitle>
                  <p className="text-xs text-gray-600 line-clamp-2">
                    {project.description}
                  </p>
                </div>
                <Button variant="ghost" size="sm" className="text-gray-400 hover:text-gray-600 h-6 w-6 p-0">
                  <MoreHorizontal className="h-3 w-3" />
                </Button>
              </div>
            </CardHeader>
            
            <CardContent className="pt-0 space-y-3">
              {/* Status and Priority */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  {getStatusIcon(project.status)}
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[project.status]}`}>
                    {project.status.replace('_', ' ')}
                  </span>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${priorityColors[project.priority]}`}>
                  {project.priority}
                </span>
              </div>

              {/* Budget Information */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-600">Budget</span>
                  <span className="font-medium">{formatCurrency(project.budget)}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-600">Spent</span>
                  <span className={`font-medium ${utilizationColor}`}>
                    {formatCurrency(project.spent)} ({utilization.toFixed(1)}%)
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-1.5">
                  <div
                    className={`h-1.5 rounded-full ${utilizationColor.replace('text-', 'bg-')}`}
                    style={{ width: `${Math.min(utilization, 100)}%` }}
                  />
                </div>
              </div>

              {/* Project Details */}
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Department</span>
                  <span className="font-medium">{project.department}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Owner</span>
                  <span className="font-medium">{project.owner}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Team Size</span>
                  <span className="font-medium">{project.teamSize} members</span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                <div className="flex items-center space-x-2 text-xs text-gray-500">
                  <Calendar className="h-3 w-3" />
                  <span>Updated {new Date(project.lastUpdated).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                    <Eye className="h-3 w-3" />
                  </Button>
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                    <Edit className="h-3 w-3" />
                  </Button>
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0 text-red-600 hover:text-red-700">
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );

  // List View Component
  const ListView = ({ projects }: { projects: Project[] }) => (
    <div className="space-y-3">
      {projects.map((project) => {
        const utilization = getBudgetUtilization(project.budget, project.spent);
        const utilizationColor = getBudgetUtilizationColor(utilization);
        
        return (
          <Card key={project.id} className="bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="p-3">
              <div className="flex items-center justify-between">
                {/* Project Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-3">
                    <div className="flex-shrink-0">
                      <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                        <FolderKanban className="h-4 w-4 text-blue-600" />
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2 mb-1">
                        <h3 className="text-sm font-semibold text-gray-900 truncate">
                          {project.name}
                        </h3>
                        <div className="flex items-center space-x-1">
                          {getStatusIcon(project.status)}
                          <span className={`px-1.5 py-0.5 rounded-full text-xs font-medium ${statusColors[project.status]}`}>
                            {project.status.replace('_', ' ')}
                          </span>
                          <span className={`px-1.5 py-0.5 rounded-full text-xs font-medium ${priorityColors[project.priority]}`}>
                            {project.priority}
                          </span>
                        </div>
                      </div>
                      <p className="text-xs text-gray-600 mb-1 line-clamp-1">
                        {project.description}
                      </p>
                      <div className="flex items-center space-x-3 text-xs text-gray-500">
                        <span className="flex items-center space-x-1">
                          <Users className="h-3 w-3" />
                          <span>{project.teamSize} members</span>
                        </span>
                        <span className="flex items-center space-x-1">
                          <Calendar className="h-3 w-3" />
                          <span>Updated {new Date(project.lastUpdated).toLocaleDateString()}</span>
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Budget Info */}
                <div className="flex items-center space-x-4 mr-4">
                  <div className="text-right">
                    <div className="text-xs text-gray-600">Budget</div>
                    <div className="text-sm font-medium">{formatCurrency(project.budget)}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-gray-600">Spent</div>
                    <div className={`text-sm font-medium ${utilizationColor}`}>
                      {formatCurrency(project.spent)}
                    </div>
                    <div className="text-xs text-gray-500">
                      {utilization.toFixed(1)}% utilized
                    </div>
                  </div>
                  <div className="w-20">
                    <div className="w-full bg-gray-200 rounded-full h-1.5">
                      <div
                        className={`h-1.5 rounded-full ${utilizationColor.replace('text-', 'bg-')}`}
                        style={{ width: `${Math.min(utilization, 100)}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Department & Owner */}
                <div className="flex items-center space-x-4 mr-4">
                  <div className="text-right">
                    <div className="text-xs text-gray-600">Department</div>
                    <div className="text-sm font-medium">{project.department}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-gray-600">Owner</div>
                    <div className="text-sm font-medium">{project.owner}</div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center space-x-1">
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                    <Eye className="h-3 w-3" />
                  </Button>
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                    <Edit className="h-3 w-3" />
                  </Button>
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0 text-red-600 hover:text-red-700">
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-4">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Projects
          </h1>
          <p className="text-sm text-gray-600">
            Manage your CapEx projects and track their progress
          </p>
        </div>

        {/* Action Bar */}
        <div className="bg-white rounded-lg p-3 shadow-sm border mb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <FolderKanban className="h-4 w-4 text-blue-600" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-gray-900">Project Management</h2>
                <p className="text-xs text-gray-600">Create and track capital expenditure projects</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              {/* Debug Panel Toggle */}
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowDebugPanel(!showDebugPanel)}
                className="flex items-center space-x-1 h-8 px-3 text-xs"
              >
                <Bug className="w-3 h-3" />
                <span>Debug</span>
              </Button>
              <Button className="bg-blue-600 hover:bg-blue-700 text-white h-8 px-3 text-xs">
                <Plus className="h-3 w-3 mr-1" />
                New Project
              </Button>
            </div>
          </div>
        </div>

        {/* Debug Panel */}
        {showDebugPanel && (
          <div className="bg-gray-50 rounded-lg p-3 shadow-sm border mb-4">
            <div className="mb-3">
              <h3 className="text-base font-semibold text-gray-900 mb-1">API Debug Panel</h3>
              <p className="text-xs text-gray-600">Test API connectivity and view detailed results</p>
            </div>
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <Button
                  onClick={handleQuickStatusCheck}
                  className="flex items-center space-x-1 h-8 px-3 text-xs"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Quick Check</span>
                </Button>
                <Button
                  onClick={handleTestApi}
                  disabled={isTestingApi}
                  className="flex items-center space-x-1 h-8 px-3 text-xs"
                >
                  <RefreshCw className={`w-3 h-3 ${isTestingApi ? 'animate-spin' : ''}`} />
                  <span>{isTestingApi ? 'Testing...' : 'Full Test'}</span>
                </Button>
                <Button
                  onClick={clearAuthToken}
                  className="flex items-center space-x-1 text-red-600 hover:text-red-700 h-8 px-3 text-xs"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Clear Token</span>
                </Button>
                <div className="text-xs text-gray-600">
                  API URL: {process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001'}
                </div>
              </div>

              {apiTestResults && (
                <div className="space-y-3">
                  {apiTestResults.error ? (
                    <div className="text-red-600 bg-red-50 p-2 rounded-md text-xs">
                      <strong>Test Error:</strong> {apiTestResults.error}
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <div className="bg-white p-3 rounded-lg border border-gray-200">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-medium">Health Check</span>
                            <div className={`w-2 h-2 rounded-full ${
                              apiTestResults.health.success ? 'bg-green-500' : 'bg-red-500'
                            }`}></div>
                          </div>
                          <div className="text-xs text-gray-600">
                            Status: {apiTestResults.health.status}<br/>
                            Time: {apiTestResults.health.responseTime}ms
                          </div>
                          {apiTestResults.health.error && (
                            <div className="mt-1 text-xs text-red-600">
                              Error: {apiTestResults.health.error}
                            </div>
                          )}
                        </div>

                        <div className="bg-white p-3 rounded-lg border border-gray-200">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-medium">Projects API</span>
                            <div className={`w-2 h-2 rounded-full ${
                              apiTestResults.projects.success ? 'bg-green-500' : 'bg-red-500'
                            }`}></div>
                          </div>
                          <div className="text-xs text-gray-600">
                            Status: {apiTestResults.projects.status}<br/>
                            Time: {apiTestResults.projects.responseTime}ms
                          </div>
                          {apiTestResults.projects.error && (
                            <div className="mt-1 text-xs text-red-600">
                              Error: {apiTestResults.projects.error}
                            </div>
                          )}
                        </div>

                        <div className="bg-white p-3 rounded-lg border border-gray-200">
                          <div className="text-xs font-medium mb-2">Summary</div>
                          <div className="text-xs text-gray-600 space-y-1">
                            <div>Total Tests: {apiTestResults.summary.totalTests}</div>
                            <div className="text-green-600">Passed: {apiTestResults.summary.passed}</div>
                            <div className="text-red-600">Failed: {apiTestResults.summary.failed}</div>
                            <div>Avg Response: {apiTestResults.summary.averageResponseTime}ms</div>
                          </div>
                        </div>
                      </div>

                      <div className="bg-gray-100 p-2 rounded-md">
                        <div className="text-xs font-medium mb-1">Raw Response Data:</div>
                        <pre className="text-xs text-gray-700 overflow-auto max-h-24">
                          {JSON.stringify(apiTestResults, null, 2)}
                        </pre>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Authentication Error */}
        {authError && (
          <div className="bg-red-50 rounded-lg p-3 shadow-sm border border-red-200 mb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 text-red-600" />
                <div>
                  <p className="text-sm font-medium text-red-800">Authentication Error</p>
                  <p className="text-xs text-red-600">{authError}</p>
                </div>
              </div>
              <Button
                onClick={() => window.location.reload()}
                variant="outline"
                size="sm"
                className="text-red-600 border-red-300 hover:bg-red-50 h-8 px-3 text-xs"
              >
                Refresh Page
              </Button>
            </div>
          </div>
        )}

        {/* Stats Cards */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            {[...Array(4)].map((_, i) => (
              <Card key={i} className="bg-white border border-gray-200 shadow-sm">
                <CardContent className="p-3">
                  <div className="animate-pulse">
                    <div className="h-3 bg-gray-200 rounded w-3/4 mb-2"></div>
                    <div className="h-6 bg-gray-200 rounded w-1/2"></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            <Card className="bg-white border border-gray-200 shadow-sm">
              <CardContent className="p-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-gray-600">Total Projects</p>
                    <p className="text-lg font-bold text-gray-900">{stats?.totalProjects || 0}</p>
                  </div>
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <FolderKanban className="h-4 w-4 text-blue-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white border border-gray-200 shadow-sm">
              <CardContent className="p-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-gray-600">Total Budget</p>
                    <p className="text-lg font-bold text-gray-900">
                      {formatCurrency(stats?.totalBudget || 0)}
                    </p>
                  </div>
                  <div className="p-2 bg-green-100 rounded-lg">
                    <DollarSign className="h-4 w-4 text-green-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white border border-gray-200 shadow-sm">
              <CardContent className="p-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-gray-600">Active Projects</p>
                    <p className="text-lg font-bold text-gray-900">
                      {stats?.activeProjects || 0}
                    </p>
                  </div>
                  <div className="p-2 bg-orange-100 rounded-lg">
                    <TrendingUp className="h-4 w-4 text-orange-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white border border-gray-200 shadow-sm">
              <CardContent className="p-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-gray-600">Team Members</p>
                    <p className="text-lg font-bold text-gray-900">
                      {stats?.teamMembers || 0}
                    </p>
                  </div>
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <Users className="h-4 w-4 text-purple-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Filters and Search */}
        <div className="bg-white rounded-lg p-3 shadow-sm border mb-4">
          <div className="flex items-center justify-between mb-3">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 flex-1">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-3 w-3 text-gray-400" />
                <Input
                  placeholder="Search projects..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8 h-8 text-xs"
                />
              </div>

              {/* Status Filter */}
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-2 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs h-8"
              >
                <option value="all">All Status</option>
                <option value="draft">Draft</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>

              {/* Priority Filter */}
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="px-2 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs h-8"
              >
                <option value="all">All Priorities</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>

              {/* Department Filter */}
              <select
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value)}
                className="px-2 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs h-8"
              >
                <option value="all">All Departments</option>
                <option value="IT Infrastructure">IT Infrastructure</option>
                <option value="Software Engineering">Software Engineering</option>
                <option value="Security">Security</option>
                <option value="Facilities">Facilities</option>
                <option value="AI/ML">AI/ML</option>
              </select>
            </div>

            {/* View Toggle */}
            <div className="flex items-center space-x-2 ml-3">
              <span className="text-xs font-medium text-gray-700">View:</span>
              <div className="flex bg-gray-100 rounded-lg p-0.5">
                <Button
                  variant={viewMode === 'grid' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setViewMode('grid')}
                  className={`h-6 px-2 text-xs ${viewMode === 'grid' ? 'bg-white shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}
                >
                  <Grid3X3 className="h-3 w-3" />
                </Button>
                <Button
                  variant={viewMode === 'list' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setViewMode('list')}
                  className={`h-6 px-2 text-xs ${viewMode === 'list' ? 'bg-white shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}
                >
                  <List className="h-3 w-3" />
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Projects View */}
        {viewMode === 'grid' ? (
          <GridView projects={projects} />
        ) : (
          <ListView projects={projects} />
        )}

        {/* Pagination */}
        {paginationData && paginationData.total_pages > 1 && (
          <div className="bg-white rounded-lg p-3 shadow-sm border mt-4">
            <div className="flex items-center justify-between">
              <div className="text-xs text-gray-600">
                Showing {paginationData.page * paginationData.page_size - paginationData.page_size + 1} to {Math.min(paginationData.page * paginationData.page_size, paginationData.total)} of {paginationData.total} projects
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={!paginationData.has_prev}
                  className="h-8 px-3 text-xs"
                >
                  Previous
                </Button>
                <div className="flex items-center space-x-1">
                  {getPageNumbers().map((page, index) => (
                    page === '...' ? (
                      <span key={`ellipsis-${index}`} className="px-2 text-xs text-gray-500">
                        ...
                      </span>
                    ) : (
                      <Button
                        key={page}
                        variant={page === currentPage ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => handlePageChange(page as number)}
                        className="h-8 px-3 text-xs"
                      >
                        {page}
                      </Button>
                    )
                  ))}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={!paginationData.has_next}
                  className="h-8 px-3 text-xs"
                >
                  Next
                </Button>
              </div>
              <div className="flex items-center space-x-3 text-xs text-gray-600">
                <div className="flex items-center space-x-2">
                  <span>Go to page:</span>
                  <Input
                    type="number"
                    min="1"
                    max={paginationData.total_pages}
                    value={goToPageInput}
                    onChange={(e) => setGoToPageInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleGoToPage()}
                    className="w-16 h-8 text-xs text-center"
                    placeholder={currentPage.toString()}
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleGoToPage}
                    disabled={!goToPageInput || parseInt(goToPageInput) < 1 || parseInt(goToPageInput) > paginationData.total_pages}
                    className="h-8 px-2 text-xs"
                  >
                    Go
                  </Button>
                </div>
                <div className="flex items-center space-x-2">
                  <span>Items per page:</span>
                  <select
                    value={itemsPerPage}
                    onChange={(e) => handleItemsPerPageChange(Number(e.target.value))}
                    className="px-2 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs h-8"
                  >
                    <option value="12">12</option>
                    <option value="24">24</option>
                    <option value="48">48</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Empty State */}
        {projects.length === 0 && (
          <div className="bg-white rounded-lg p-6 shadow-sm border text-center">
            <FolderKanban className="h-8 w-8 text-gray-400 mx-auto mb-3" />
            <h3 className="text-base font-medium text-gray-900 mb-2">No projects found</h3>
            <p className="text-xs text-gray-600 mb-4">
              {searchTerm || statusFilter !== 'all' || priorityFilter !== 'all' || departmentFilter !== 'all'
                ? 'Try adjusting your filters or search terms.'
                : 'Get started by creating your first project.'}
            </p>
            <Button className="bg-blue-600 hover:bg-blue-700 text-white h-8 px-3 text-xs">
              <Plus className="h-3 w-3 mr-1" />
              Create Project
            </Button>
          </div>
        )}
      </div>
    </div>
  );
} 