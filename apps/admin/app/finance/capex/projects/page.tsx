'use client';

import React, { useState } from 'react';
import ProjectsConversation from './components/ProjectsConversation';
import { ProjectsInsightsPanel } from './components/ProjectsInsightsPanel';
import { ProjectDetailsPanel } from './components/ProjectDetailsPanel';
import { useFetchProjects } from '@/shared/fetch/projects/useFetchProjects';
import { useFetchAopMetadata, type AopFilterMetadata } from '@/shared/fetch/aop/useFetchAopMetadata';
import { 
  Button, 
  ChatProvider,
  ActionSuggestions
} from '@synteraiq/design-system';
import { 
  FolderOpen,
  X,
  ChevronLeft,
  Search,
  ChevronRight
} from 'lucide-react';

export default function ProjectsAgentPage() {
  const [conversationState, setConversationState] = useState<any>(null);
  const [sessionId, setSessionId] = useState<string>(`projects:${crypto.randomUUID()}`);
  const [showInsights, setShowInsights] = useState(true);
  const [selectedProject, setSelectedProject] = useState<any>(null);
  const [dashboardFilter, setDashboardFilter] = useState({ status: 'all', department: 'all', projectType: 'all' });
  const [searchQuery, setSearchQuery] = useState('');
  
  // Fetch projects from API
  const { 
    data: fetchedProjects = [], 
    isLoading: isLoadingProjects 
  } = useFetchProjects({
    status: dashboardFilter.status !== 'all' ? dashboardFilter.status : undefined,
    department: dashboardFilter.department !== 'all' ? dashboardFilter.department : undefined,
    project_type: dashboardFilter.projectType !== 'all' ? dashboardFilter.projectType : undefined,
    search: searchQuery
  });

  // Fetch filter metadata from API
  const { 
    data: filterMetadata, 
    isLoading: isLoadingMetadata,
    error: metadataError 
  } = useFetchAopMetadata() as { 
    data: AopFilterMetadata | undefined; 
    isLoading: boolean; 
    error: Error | null;
  };

  // Map API data to dashboard format
  const dashboardProjects = fetchedProjects.map((project: any) => ({
    id: project.project_no || project.id,
    name: project.name,
    department: project.department,
    budget: `₹${Math.round(project.total_balance)} L`,
    status: project.status,
    startDate: project.created_at?.split('T')[0] || '2024-01-01',
    endDate: project.end_date || '2024-12-31',
    owner: project.owner || 'Project Manager',
    description: project.description,
    priority: project.priority,
    type: project.type,
    nature: project.nature,
    total_balance: project.total_balance
  }));

  // Use API metadata for departments, fallback to project data
  const departments: string[] = filterMetadata?.departments || 
    Array.from(new Set(dashboardProjects.map(p => p.department).filter(Boolean)));
  
  // No client-side filtering needed - all filtering is done server-side
  const filteredProjects = dashboardProjects;
  
  const handleProjectClick = (project: any) => {
    setSelectedProject(project);
    // Open chat directly when project is clicked
    setConversationState({ 
      message: `Tell me about project ${project.id}: ${project.name}`,
      action: 'project_overview',
      projectContext: project
    });
  };

  return (
    <div className="flex h-[calc(100vh-var(--header-h,64px))] bg-background">
      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Welcome Message & Quick Actions */}
        {!conversationState && (
          <div className="flex-1 overflow-hidden">
            <div className="h-full px-6 py-4 space-y-4">
              {/* Welcome Section for Projects IQ */}
              <div className="flex items-center gap-3 mb-4">
                <div className="flex items-center justify-center w-8 h-8 bg-gradient-to-br from-cyan-500/20 to-cyan-600/20 rounded-lg">
                  <FolderOpen className="h-4 w-4 text-cyan-600" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold">Projects IQ</h2>
                  <p className="text-xs text-muted-foreground">
                    AI-powered project analysis from uploaded AOPs
                  </p>
                </div>
              </div>
              
              {/* Error State for Metadata */}
              {metadataError && (
                <div className="mb-3 p-2 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded text-xs text-red-700 dark:text-red-400">
                  Failed to load filter options. Using fallback data.
                </div>
              )}

              {/* Projects Dashboard */}
              <div className="flex-1 flex flex-col min-h-0">
                <div className="flex justify-between items-center mb-3">
                  {/* Search Input - Left aligned, wider */}
                  <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <input
                      type="text"
                      placeholder="Search projects by name, ID, department, or owner..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="text-sm border rounded-lg pl-10 pr-4 py-2 bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 w-full"
                    />
                  </div>
                  
                  {/* Filters - Right aligned */}
                  <div className="flex gap-2 items-center">
                    <select 
                      className="text-xs border rounded px-3 py-2 bg-background min-w-[140px]"
                      value={dashboardFilter.department}
                      onChange={(e) => setDashboardFilter(prev => ({ ...prev, department: e.target.value }))}
                      disabled={isLoadingMetadata}
                    >
                      <option value="all">
                        {isLoadingMetadata ? 'Loading departments...' : 'All Departments'}
                      </option>
                      {departments.map((dept: string) => (
                        <option key={dept} value={dept}>{dept}</option>
                      ))}
                    </select>
                    
                    <select 
                      className="text-xs border rounded px-3 py-2 bg-background min-w-[120px]"
                      value={dashboardFilter.status}
                      onChange={(e) => setDashboardFilter(prev => ({ ...prev, status: e.target.value }))}
                      disabled={isLoadingMetadata}
                    >
                      <option value="all">All Status</option>
                      {filterMetadata?.statuses?.map((status: string) => (
                        <option key={status} value={status}>{status}</option>
                      ))}
                    </select>

                    <select 
                      className="text-xs border rounded px-3 py-2 bg-background min-w-[120px]"
                      value={dashboardFilter.projectType}
                      onChange={(e) => setDashboardFilter(prev => ({ ...prev, projectType: e.target.value }))}
                      disabled={isLoadingMetadata}
                    >
                      <option value="all">
                        {isLoadingMetadata ? 'Loading types...' : 'All Types'}
                      </option>
                      {filterMetadata?.project_types?.map((type: string) => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                  </div>
                </div>
                
                {/* Projects Table */}
                <div className="flex-1 border rounded-lg overflow-hidden">
                  <div className="bg-muted/50 px-4 py-2 border-b">
                    <div className="grid grid-cols-7 gap-3 text-xs font-medium text-muted-foreground">
                      <span>Project ID</span>
                      <span className="col-span-2">Project Name</span>
                      <span>Department</span>
                      <span>Type</span>
                      <span>Budget</span>
                      <span>Status</span>
                    </div>
                  </div>
                  <div className="divide-y max-h-96 overflow-y-auto">
                    {isLoadingProjects ? (
                      <div className="flex items-center justify-center py-8">
                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                      </div>
                    ) : filteredProjects.length === 0 ? (
                      <div className="text-center py-8 text-sm text-muted-foreground">
                        No projects found matching your criteria
                      </div>
                    ) : (
                      filteredProjects.map((project) => (
                        <div 
                          key={project.id}
                          className={`px-4 py-2 hover:bg-muted/30 cursor-pointer transition-colors ${
                            selectedProject?.id === project.id ? 'bg-muted/20 border-l-2 border-primary' : ''
                          }`}
                          onClick={() => handleProjectClick(project)}
                        >
                          <div className="grid grid-cols-7 gap-3 text-xs">
                            <span className="font-medium">{project.id}</span>
                            <div className="col-span-2">
                              <span className="truncate block">{project.name}</span>
                            </div>
                            <span className="truncate">{project.department}</span>
                            <span className="truncate text-muted-foreground" title={project.type}>
                              {project.type}
                            </span>
                            <span className="font-medium">{project.budget}</span>
                            <span className={`px-2 py-1 rounded-full text-center ${
                              project.status?.toLowerCase() === 'active' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                              project.status?.toLowerCase() === 'planned' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                              project.status?.toLowerCase() === 'completed' ? 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400' :
                              project.status?.toLowerCase() === 'cancelled' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
                              project.status?.toLowerCase() === 'on_hold' ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400' :
                              'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                            }`}>
                              {project.status}
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
              
              {/* Quick Chat Bar */}
              <div className="border-t pt-3 mt-4">
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Ask about projects, budgets, or departments..."
                    className="flex-1 text-sm border rounded-lg px-3 py-2 bg-background focus:outline-none focus:ring-2 focus:ring-primary/20"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && e.currentTarget.value.trim()) {
                        setConversationState({ message: e.currentTarget.value.trim() });
                        e.currentTarget.value = '';
                      }
                    }}
                  />
                  <button 
                    className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm hover:bg-primary/90 transition-colors"
                    onClick={(e) => {
                      const input = e.currentTarget.previousElementSibling as HTMLInputElement;
                      if (input?.value.trim()) {
                        setConversationState({ message: input.value.trim() });
                        input.value = '';
                      }
                    }}
                  >
                    Send
                  </button>
                </div>
                
                {/* Google Chat-style suggestions */}
                <div className="mt-3">
                  <ActionSuggestions 
                    title="Try asking:"
                    suggestions={[
                      {
                        id: 'view-all',
                        label: 'View all projects',
                        icon: '📋',
                        action: () => setConversationState({ message: 'Show all projects', action: 'view_all' }),
                        variant: 'primary'
                      },
                      {
                        id: 'cross-dept',
                        label: 'Cross-department projects',
                        icon: '🔄',
                        action: () => setConversationState({ message: "List projects common across departments", action: 'cross_dept' }),
                        variant: 'default'
                      },
                      {
                        id: 'budget-it',
                        label: 'Total budget for IT?',
                        icon: '💰',
                        action: () => setConversationState({ message: "What is the total budget for IT department?" }),
                        variant: 'default'
                      },
                      {
                        id: 'active-count',
                        label: 'Active projects',
                        icon: '📊',
                        action: () => setConversationState({ message: "How many active projects are there?" }),
                        variant: 'default'
                      },
                      {
                        id: 'timeline',
                        label: 'Timelines',
                        icon: '📅',
                        action: () => setConversationState({ message: "Show project timelines" }),
                        variant: 'secondary'
                      }
                    ]}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Active Conversation */}
        {conversationState && (
          <div className="flex-1 overflow-hidden relative">
            <ChatProvider>
              <ProjectsConversation
                projects={dashboardProjects}
                onState={(state, id) => {
                  setConversationState(state);
                  if (id) setSessionId(id);
                  
                  // Auto-switch to project details
                  if (state?.show_project_details && state?.project_details) {
                    setSelectedProject(state.project_details);
                    setShowInsights(true);
                  }
                }}
                onProjectSelect={(project) => {
                  setSelectedProject(project);
                  setShowInsights(true);
                }}
                onBackToDashboard={() => {
                  setConversationState(null);
                  setSelectedProject(null);
                }}
                seedMessage={(() => {
                  if (conversationState.action === 'view_all') {
                    return 'Show all projects';
                  }
                  if (conversationState.action === 'total_budget') {
                    return 'What is the total budget allocated across all projects?';
                  }
                  if (conversationState.action === 'by_department') {
                    return 'Show budget breakdown by department';
                  }
                  if (conversationState.action === 'cross_dept') {
                    return 'List projects common across departments';
                  }
                  if (conversationState.action === 'active') {
                    return 'Show all active projects';
                  }
                  if (conversationState.action === 'planned') {
                    return 'Show planned projects';
                  }
                  if (conversationState.action === 'timeline') {
                    return 'Show project timelines';
                  }
                  if (conversationState.action === 'progress') {
                    return 'Show project progress overview';
                  }
                  return conversationState.message || `/start_${conversationState.action || 'chat'}`;
                })()}
                initialSessionId={sessionId}
              />
            </ChatProvider>
          </div>
        )}
      </div>

      {/* Right Sidebar - Show AI Insights and Project Details */}
      {(showInsights || conversationState || selectedProject) && (
        <div className="w-[30%] min-w-[320px] max-w-[480px] border-l bg-muted/10 flex flex-col">
          <div className="bg-background border-b">
            <div className="flex items-center justify-between p-4">
              <h3 className="text-sm font-medium flex items-center gap-2">
                <div className="flex items-center justify-center w-6 h-6 bg-gradient-to-br from-purple-500/20 to-purple-600/20 rounded">
                  <span className="text-xs">✨</span>
                </div>
                {selectedProject ? `${selectedProject.id} Insights` : 'AI Insights'}
              </h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setShowInsights(false);
                  setSelectedProject(null);
                }}
                className="h-6 w-6 p-0"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4">
            {selectedProject ? (
              <ProjectDetailsPanel 
                project={selectedProject}
                onClose={() => {
                  setSelectedProject(null);
                }}
                simplified={true}
              />
            ) : (
              <ProjectsInsightsPanel 
                snapshot={conversationState} 
                sessionId={sessionId}
                projects={dashboardProjects}
              />
            )}
          </div>
        </div>
      )}
      
      {/* Floating button to reopen insights */}
      {!showInsights && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowInsights(true)}
          className="fixed right-4 top-20 z-50"
        >
          <ChevronLeft className="h-4 w-4 mr-1" />
          Insights
        </Button>
      )}
    </div>
  );
}