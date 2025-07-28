'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@ui/card';
import { Input } from '@ui/input';
import { FolderOpen, DollarSign, Users, Calendar, TrendingUp, BarChart3, Brain, Search, Filter, Eye } from 'lucide-react';
import { SmartUploadComponent } from '../../components/SmartUploadComponent';
import { ProjectService } from '../../lib/project-service';
import { smartUploadService, type SmartUploadResult, type UploadPreviewResult } from '../../lib/smart-upload-service';

import { Project } from '../../lib/project-service';

interface ProjectStats {
  totalProjects: number;
  totalBudget: number;
  activeProjects: number;
}

interface AOPProject {
  id: string;
  name: string;
  department: string;
  budget: number;
  status: 'active' | 'pending' | 'completed';
  uploadDate: string;
  description?: string;
}

export default function UploadAOPPage() {
  const router = useRouter();
  const [existingProjects, setExistingProjects] = useState<Project[]>([]);
  const [projectStats, setProjectStats] = useState<ProjectStats>({
    totalProjects: 0,
    totalBudget: 0,
    activeProjects: 0
  });
  const [isLoadingProjects, setIsLoadingProjects] = useState(true);
  const [uploadHistory, setUploadHistory] = useState<any[]>([]);
  const [lastUploadResult, setLastUploadResult] = useState<SmartUploadResult | null>(null);
  const [isLoadingLastUpload, setIsLoadingLastUpload] = useState(true);
  const [aopProjects, setAopProjects] = useState<AOPProject[]>([]);
  const [filteredProjects, setFilteredProjects] = useState<AOPProject[]>([]);
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [budgetFilter, setBudgetFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'upload' | 'list'>('upload');

  // Mock AOP projects data
  const mockAOPProjects: AOPProject[] = [
    {
      id: '1',
      name: 'Cloud Infrastructure Upgrade',
      department: 'IT',
      budget: 250000,
      status: 'active',
      uploadDate: '2024-01-15',
      description: 'Migrate to cloud infrastructure for improved scalability'
    },
    {
      id: '2',
      name: 'Manufacturing Equipment',
      department: 'Operations',
      budget: 450000,
      status: 'pending',
      uploadDate: '2024-01-14',
      description: 'New production line equipment for increased capacity'
    },
    {
      id: '3',
      name: 'Office Renovation',
      department: 'Facilities',
      budget: 75000,
      status: 'completed',
      uploadDate: '2024-01-12',
      description: 'Modernize workspace for hybrid work environment'
    },
    {
      id: '4',
      name: 'Software Licensing',
      department: 'IT',
      budget: 120000,
      status: 'active',
      uploadDate: '2024-01-10',
      description: 'Enterprise software licenses for development tools'
    },
    {
      id: '5',
      name: 'Security System Upgrade',
      department: 'Security',
      budget: 85000,
      status: 'pending',
      uploadDate: '2024-01-08',
      description: 'Enhanced security infrastructure and monitoring'
    }
  ];

  // Fetch existing projects on component mount
  useEffect(() => {
    const fetchExistingProjects = async () => {
      try {
        const projectService = ProjectService.getInstance();
        
        // Check API mode from localStorage and set it in ProjectService
        const apiMode = localStorage.getItem('api_mode') === 'true';
        projectService.setApiMode(apiMode);
        
        const projects = await projectService.getProjects();
        const stats = await projectService.getProjectStats();
        
        setExistingProjects(projects.slice(0, 5)); // Show first 5 projects
        setProjectStats({
          totalProjects: stats.totalProjects,
          totalBudget: stats.totalBudget,
          activeProjects: stats.activeProjects
        });
        
        // Set AOP projects
        setAopProjects(mockAOPProjects);
        setFilteredProjects(mockAOPProjects);
      } catch (error) {
        console.error('Failed to fetch existing projects:', error);
        // Still set mock data even if API fails
        setAopProjects(mockAOPProjects);
        setFilteredProjects(mockAOPProjects);
      } finally {
        setIsLoadingProjects(false);
      }
    };

    fetchExistingProjects();
  }, []);

  // Fetch upload history and last upload result
  useEffect(() => {
    const fetchUploadData = async () => {
      try {
        const [history, lastUpload] = await Promise.all([
          smartUploadService.getUploadHistory(5),
          smartUploadService.getLastUploadResult()
        ]);
        
        setUploadHistory(history.history || []);
        setLastUploadResult(lastUpload);
      } catch (error) {
        console.error('Failed to fetch upload data:', error);
      } finally {
        setIsLoadingLastUpload(false);
      }
    };

    fetchUploadData();
  }, []);

  // Filter projects based on search term, department, and budget
  useEffect(() => {
    let filtered = aopProjects;

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(project => 
        project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        project.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by department
    if (departmentFilter) {
      filtered = filtered.filter(project => 
        project.department.toLowerCase().includes(departmentFilter.toLowerCase())
      );
    }

    // Filter by budget range
    if (budgetFilter) {
      const budget = parseInt(budgetFilter);
      if (!isNaN(budget)) {
        filtered = filtered.filter(project => project.budget >= budget);
      }
    }

    setFilteredProjects(filtered);
  }, [aopProjects, searchTerm, departmentFilter, budgetFilter]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const handleUploadComplete = (result: SmartUploadResult) => {
    console.log('Upload completed:', result);
    setLastUploadResult(result); // Update the last upload result immediately
    // Refresh projects list
    window.location.reload();
  };

  const handlePreviewComplete = (result: UploadPreviewResult) => {
    console.log('Preview completed:', result);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            AOP Management
          </h1>
          <p className="text-sm text-gray-600 mb-4">
            Upload your Approved Project List to initialize budget lines and create CapEx projects
          </p>
          
          {/* Tab Navigation */}
          <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg w-fit">
            <button
              onClick={() => setActiveTab('upload')}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                activeTab === 'upload'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Upload AOP
            </button>
            <button
              onClick={() => setActiveTab('list')}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                activeTab === 'list'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Project List
            </button>
          </div>
        </div>
        {/* Tab Content */}
        {activeTab === 'upload' ? (
          /* Upload Tab Content */
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          {/* Smart Upload Section - Takes 2 columns */}
          <div className="xl:col-span-2 space-y-4">
            <SmartUploadComponent 
              onUploadComplete={handleUploadComplete}
              onPreviewComplete={handlePreviewComplete}
            />
            
            {/* AI Processing Results */}
            <div className="bg-white rounded-lg p-3 shadow-sm border">
              <div className="mb-4">
                <h2 className="text-lg font-semibold text-gray-900 mb-2">AI Processing Results</h2>
                <p className="text-sm text-gray-600">Intelligent analysis and processing summary from your last upload</p>
              </div>
              <div>
                {isLoadingLastUpload ? (
                  <div className="space-y-3">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="animate-pulse">
                        <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                        <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                      </div>
                    ))}
                  </div>
                ) : lastUploadResult ? (
                  <>
                    {/* Summary Stats */}
                    <div className="mb-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-center">
                        <div>
                          <div className="text-lg font-bold text-green-600">
                            {lastUploadResult.processing_details.steps_completed}/{lastUploadResult.processing_details.agent_results.length}
                          </div>
                          <div className="text-xs text-gray-600">Agents Completed</div>
                        </div>
                        <div>
                          <div className={`text-lg font-bold ${smartUploadService.getQualityScoreColor(lastUploadResult.quality_score)}`}>
                            {smartUploadService.formatQualityScore(lastUploadResult.quality_score)}
                          </div>
                          <div className="text-xs text-gray-600">Quality Score</div>
                        </div>
                        <div>
                          <div className="text-lg font-bold text-purple-600">
                            {lastUploadResult.processing_time.toFixed(1)}s
                          </div>
                          <div className="text-xs text-gray-600">Total Time</div>
                        </div>
                        <div>
                          <div className="text-lg font-bold text-blue-600">
                            {lastUploadResult.projects_created}
                          </div>
                          <div className="text-xs text-gray-600">Projects Created</div>
                        </div>
                      </div>
                    </div>

                    {/* Detailed Agent Results */}
                    <div className="space-y-3">
                      {lastUploadResult.processing_details.agent_results.map((step, index) => (
                        <div key={index} className="bg-white border border-gray-200 rounded-lg shadow-sm">
                          <div className="p-3 border-b border-gray-100">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-3">
                                <div className="p-2 bg-blue-100 rounded-lg">
                                  <span className="text-base">{smartUploadService.getProcessingStepIcon(step.agent)}</span>
                                </div>
                                <div>
                                  <h3 className="text-sm font-semibold text-gray-900">{smartUploadService.getProcessingStepName(step.agent)}</h3>
                                  <p className="text-xs text-gray-600">
                                    {step.success ? 'Processing completed successfully' : 'Processing encountered issues'}
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-center space-x-3">
                                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                                  step.success ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                }`}>
                                  {step.success ? 'Success' : 'Failed'}
                                </span>
                                <span className="text-xs text-gray-500">{step.processing_time.toFixed(1)}s</span>
                              </div>
                            </div>
                          </div>
                          <div className="p-3">
                            {/* Agent Insights */}
                            {Object.keys(step.insights).length > 0 && (
                              <div className="mb-3">
                                <h4 className="text-xs font-medium text-gray-900 mb-2">Processing Insights</h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                                  {Object.entries(step.insights).map(([key, value]) => (
                                    <div key={key} className="bg-gray-50 p-2 rounded-lg">
                                      <div className="text-xs font-medium text-gray-600 uppercase tracking-wide">
                                        {key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                                      </div>
                                      <div className="text-sm font-semibold text-gray-900 mt-1">
                                        {typeof value === 'number' ? value.toLocaleString() : String(value)}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Errors and Warnings */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              {/* Errors */}
                              {step.errors.length > 0 && (
                                <div>
                                  <h4 className="text-xs font-medium text-red-900 mb-2 flex items-center">
                                    <span className="text-red-500 mr-1">⚠️</span>
                                    Errors Found ({step.errors.length})
                                  </h4>
                                  <div className="space-y-2">
                                    {step.errors.map((error, errorIndex) => (
                                      <div key={errorIndex} className="bg-red-50 border border-red-200 rounded-lg p-2">
                                        <div className="text-xs text-red-800">{error}</div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* Warnings */}
                              {step.warnings.length > 0 && (
                                <div>
                                  <h4 className="text-xs font-medium text-yellow-900 mb-2 flex items-center">
                                    <span className="text-yellow-500 mr-1">⚠️</span>
                                    Warnings ({step.warnings.length})
                                  </h4>
                                  <div className="space-y-2">
                                    {step.warnings.map((warning, warningIndex) => (
                                      <div key={warningIndex} className="bg-yellow-50 border border-yellow-200 rounded-lg p-2">
                                        <div className="text-xs text-yellow-800">{warning}</div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* Agent-specific details */}
                            {step.agent === 'data_processor' && (
                              <div className="mt-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                                <h4 className="text-xs font-medium text-blue-900 mb-2">Data Processing Details</h4>
                                <div className="text-xs text-blue-800">
                                  <p>• Analyzed file structure and content</p>
                                  <p>• Mapped columns to standard format</p>
                                  <p>• Applied data cleaning and normalization</p>
                                  <p>• Extracted key project information</p>
                                </div>
                              </div>
                            )}

                            {step.agent === 'validator' && (
                              <div className="mt-3 p-3 bg-green-50 rounded-lg border border-green-200">
                                <h4 className="text-xs font-medium text-green-900 mb-2">Validation Details</h4>
                                <div className="text-xs text-green-800">
                                  <p>• Verified data integrity and completeness</p>
                                  <p>• Checked business rules and constraints</p>
                                  <p>• Validated budget amounts and dates</p>
                                  <p>• Ensured compliance with AOP standards</p>
                                </div>
                              </div>
                            )}

                            {step.agent === 'enricher' && (
                              <div className="mt-3 p-3 bg-purple-50 rounded-lg border border-purple-200">
                                <h4 className="text-xs font-medium text-purple-900 mb-2">Data Enrichment Details</h4>
                                <div className="text-xs text-purple-800">
                                  <p>• Added metadata and categorization</p>
                                  <p>• Calculated risk scores and priorities</p>
                                  <p>• Generated project insights and recommendations</p>
                                  <p>• Enhanced data with AI-powered analysis</p>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Overall Recommendations */}
                    {lastUploadResult.recommendations.length > 0 && (
                      <div className="mt-4 p-3 bg-amber-50 rounded-lg border border-amber-200">
                        <h4 className="text-xs font-medium text-amber-900 mb-2 flex items-center">
                          <span className="text-amber-500 mr-1">💡</span>
                          AI Recommendations
                        </h4>
                        <div className="space-y-1">
                          {lastUploadResult.recommendations.map((recommendation, index) => (
                            <div key={index} className="flex items-start space-x-2">
                              <span className="text-amber-500 mt-0.5">•</span>
                              <span className="text-xs text-amber-800">{recommendation}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="text-center py-6 text-gray-500">
                    <Brain className="h-6 w-6 mx-auto mb-2 text-gray-400" />
                    <p className="text-sm">No upload results yet</p>
                    <p className="text-xs">Upload your first AOP file to see AI processing results</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar - Stats & Upload History */}
          <div className="space-y-4">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 gap-4">
              <Card className="bg-white border border-gray-200 shadow-sm">
                <CardContent className="p-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium text-gray-600">Total Budget</p>
                      <p className="text-lg font-bold text-gray-900">${projectStats.totalBudget.toLocaleString()}</p>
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
                      <p className="text-xs font-medium text-gray-600">Total Projects</p>
                      <p className="text-lg font-bold text-gray-900">{projectStats.totalProjects}</p>
                      <p className="text-xs text-gray-500">Active: {projectStats.activeProjects}</p>
                    </div>
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <FolderOpen className="h-4 w-4 text-blue-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white border border-gray-200 shadow-sm">
                <CardContent className="p-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium text-gray-600">Team Members</p>
                      <p className="text-lg font-bold text-gray-900">24</p>
                    </div>
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <Users className="h-4 w-4 text-purple-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

          </div>
        </div>
        ) : (
          /* List Tab Content */
          <div className="space-y-6">
            {/* Filters */}
            <div className="bg-white rounded-lg p-4 shadow-sm border">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <Input
                      type="text"
                      placeholder="Search projects..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <div className="sm:w-48">
                  <Input
                    type="text"
                    placeholder="Filter by department"
                    value={departmentFilter}
                    onChange={(e) => setDepartmentFilter(e.target.value)}
                  />
                </div>
                <div className="sm:w-48">
                  <Input
                    type="number"
                    placeholder="Min budget amount"
                    value={budgetFilter}
                    onChange={(e) => setBudgetFilter(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Project List */}
            <div className="bg-white rounded-lg shadow-sm border">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">
                  Uploaded Project Lists ({filteredProjects.length})
                </h2>
                <p className="text-sm text-gray-600 mt-1">
                  Projects from your uploaded AOP files with filtering options
                </p>
              </div>
              
              <div className="divide-y divide-gray-200">
                {filteredProjects.length > 0 ? (
                  filteredProjects.map((project) => (
                    <div key={project.id} className="p-6 hover:bg-gray-50 transition-colors">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <h3 className="text-lg font-semibold text-gray-900">
                              {project.name}
                            </h3>
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              getStatusColor(project.status)
                            }`}>
                              {project.status.charAt(0).toUpperCase() + project.status.slice(1)}
                            </span>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
                            <div className="flex items-center space-x-2">
                              <span className="text-sm font-medium text-gray-500">Department:</span>
                              <span className="text-sm text-gray-900">{project.department}</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <span className="text-sm font-medium text-gray-500">Budget:</span>
                              <span className="text-sm font-semibold text-green-600">
                                ${project.budget.toLocaleString()}
                              </span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <span className="text-sm font-medium text-gray-500">Uploaded:</span>
                              <span className="text-sm text-gray-900">{formatDate(project.uploadDate)}</span>
                            </div>
                          </div>
                          
                          {project.description && (
                            <p className="text-sm text-gray-600 mb-3">
                              {project.description}
                            </p>
                          )}
                        </div>
                        
                        <div className="flex items-center space-x-2 ml-4">
                          <Button variant="outline" size="sm">
                            <Eye className="h-4 w-4 mr-1" />
                            View Details
                          </Button>
                          <Button size="sm">
                            Create Proposal
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12">
                    <FolderOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      No projects found
                    </h3>
                    <p className="text-gray-600">
                      {aopProjects.length === 0 
                        ? 'Upload your first AOP file to see projects here'
                        : 'Try adjusting your filters to see more projects'
                      }
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
} 