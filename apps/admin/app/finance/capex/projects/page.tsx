'use client';

import React, { useState } from 'react';
import ProjectsConversation from './components/ProjectsConversation';
import { ProjectsInsightsPanel } from './components/ProjectsInsightsPanel';
import { ProjectDetailsPanel } from './components/ProjectDetailsPanel';
import { 
  Button, 
  ChatProvider,
  ActionSuggestions
} from '@synteraiq/design-system';
import { 
  FolderOpen,
  X,
  ChevronLeft,
  Search
} from 'lucide-react';

export default function ProjectsAgentPage() {
  const [conversationState, setConversationState] = useState<any>(null);
  const [sessionId, setSessionId] = useState<string>(`projects:${crypto.randomUUID()}`);
  const [showInsights, setShowInsights] = useState(true);
  const [selectedProject, setSelectedProject] = useState<any>(null);
  const [dashboardFilter, setDashboardFilter] = useState({ status: 'all', department: 'all', crossDept: 'all' });
  const [searchQuery, setSearchQuery] = useState('');
  
  // Sample projects data from uploaded AOPs
  const dashboardProjects = [
    {
      id: 'PRJ-001',
      name: 'Cloud Infrastructure Upgrade',
      department: 'IT',
      budget: '₹75L',
      status: 'active',
      startDate: '2024-01-01',
      endDate: '2024-06-30',
      progress: 45,
      owner: 'John Doe',
      crossDepartments: ['Security', 'Operations'],
      aopSource: 'AOP_FY2025_Final.xlsx'
    },
    {
      id: 'PRJ-002',
      name: 'Security Enhancement Program',
      department: 'Security',
      budget: '₹50L',
      status: 'active',
      startDate: '2024-02-01',
      endDate: '2024-12-31',
      progress: 30,
      owner: 'Jane Smith',
      aopSource: 'AOP_FY2025_Final.xlsx'
    },
    {
      id: 'PRJ-003',
      name: 'Office Renovation Phase 2',
      department: 'Facilities',
      budget: '₹120L',
      status: 'planned',
      startDate: '2024-04-01',
      endDate: '2024-09-30',
      progress: 0,
      owner: 'Mike Johnson',
      aopSource: 'AOP_FY2025_Final.xlsx'
    },
    {
      id: 'PRJ-004',
      name: 'Digital Marketing Campaign',
      department: 'Marketing',
      budget: '₹35L',
      status: 'completed',
      startDate: '2023-10-01',
      endDate: '2024-01-31',
      progress: 100,
      owner: 'Sarah Williams',
      aopSource: 'AOP_FY2024_Final.xlsx'
    },
    {
      id: 'PRJ-005',
      name: 'Data Center Migration',
      department: 'IT',
      budget: '₹200L',
      status: 'active',
      startDate: '2024-01-15',
      endDate: '2024-08-31',
      progress: 60,
      owner: 'David Brown',
      crossDepartments: ['Operations'],
      aopSource: 'AOP_FY2025_Final.xlsx'
    }
  ];
  
  const departments = Array.from(new Set(dashboardProjects.map(p => p.department).filter(Boolean)));
  
  const filteredProjects = dashboardProjects.filter(project => {
    if (dashboardFilter.status !== 'all' && project.status !== dashboardFilter.status) {
      return false;
    }
    
    if (dashboardFilter.department !== 'all' && project.department !== dashboardFilter.department) {
      return false;
    }
    
    if (dashboardFilter.crossDept === 'yes' && !project.crossDepartments) {
      return false;
    }
    
    if (dashboardFilter.crossDept === 'no' && project.crossDepartments) {
      return false;
    }
    
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      return (
        project.id.toLowerCase().includes(query) ||
        project.name.toLowerCase().includes(query) ||
        project.department?.toLowerCase().includes(query) ||
        project.owner?.toLowerCase().includes(query)
      );
    }
    
    return true;
  });
  
  const handleProjectClick = (project: any) => {
    const projectWithDetails = {
      ...project,
      milestones: [
        { name: 'Planning', status: 'completed', date: '2024-01-15' },
        { name: 'Implementation', status: 'active', date: '2024-03-01' },
        { name: 'Testing', status: 'planned', date: '2024-05-01' },
        { name: 'Deployment', status: 'planned', date: '2024-06-15' }
      ],
      budgetBreakdown: {
        allocated: project.budget,
        utilized: `₹${Math.round(parseInt(project.budget) * project.progress / 100)}L`,
        committed: `₹${Math.round(parseInt(project.budget) * 0.2)}L`,
        available: `₹${Math.round(parseInt(project.budget) * (100 - project.progress) / 100)}L`
      }
    };
    
    setSelectedProject(projectWithDetails);
    // Open chat directly when project is clicked
    setConversationState({ 
      message: `Tell me about project ${project.id}: ${project.name}`,
      action: 'project_overview',
      projectContext: {
        projectId: project.id,
        projectName: project.name,
        department: project.department,
        budget: project.budget,
        status: project.status,
        progress: project.progress
      }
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

              {/* Project Overview Cards */}
              <div className="grid grid-cols-4 gap-2 mb-4">
                <div className="p-2 bg-cyan-50 dark:bg-cyan-950/30 rounded-lg border">
                  <div className="text-lg font-semibold text-cyan-600">{dashboardProjects.length}</div>
                  <div className="text-xs text-muted-foreground">Total Projects</div>
                </div>
                <div className="p-2 bg-purple-50 dark:bg-purple-950/30 rounded-lg border">
                  <div className="text-lg font-semibold text-purple-600">₹4.8Cr</div>
                  <div className="text-xs text-muted-foreground">Total Budget</div>
                </div>
                <div className="p-2 bg-green-50 dark:bg-green-950/30 rounded-lg border">
                  <div className="text-lg font-semibold text-green-600">
                    {dashboardProjects.filter(p => p.status === 'active').length}
                  </div>
                  <div className="text-xs text-muted-foreground">Active</div>
                </div>
                <div className="p-2 bg-orange-50 dark:bg-orange-950/30 rounded-lg border">
                  <div className="text-lg font-semibold text-orange-600">
                    {dashboardProjects.filter(p => p.crossDepartments).length}
                  </div>
                  <div className="text-xs text-muted-foreground">Cross-Dept</div>
                </div>
              </div>
              
              {/* Projects Dashboard */}
              <div className="flex-1 flex flex-col min-h-0">
                <div className="flex justify-between items-center mb-3">
                  <h3 className="text-lg font-semibold">Projects from AOPs</h3>
                  <div className="flex gap-2">
                    {/* Search Input */}
                    <div className="relative">
                      <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 text-muted-foreground" />
                      <input
                        type="text"
                        placeholder="Search projects..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="text-xs border rounded pl-7 pr-3 py-1 bg-background focus:outline-none focus:ring-1 focus:ring-primary/20 w-40"
                      />
                    </div>
                    
                    <select 
                      className="text-xs border rounded px-2 py-1 bg-background"
                      value={dashboardFilter.department}
                      onChange={(e) => setDashboardFilter(prev => ({ ...prev, department: e.target.value }))}
                    >
                      <option value="all">All Departments</option>
                      {departments.map(dept => (
                        <option key={dept} value={dept}>{dept}</option>
                      ))}
                    </select>
                    
                    <select 
                      className="text-xs border rounded px-2 py-1 bg-background"
                      value={dashboardFilter.status}
                      onChange={(e) => setDashboardFilter(prev => ({ ...prev, status: e.target.value }))}
                    >
                      <option value="all">All Status</option>
                      <option value="active">Active</option>
                      <option value="planned">Planned</option>
                      <option value="completed">Completed</option>
                    </select>

                    <select 
                      className="text-xs border rounded px-2 py-1 bg-background"
                      value={dashboardFilter.crossDept}
                      onChange={(e) => setDashboardFilter(prev => ({ ...prev, crossDept: e.target.value }))}
                    >
                      <option value="all">All Projects</option>
                      <option value="yes">Cross-Dept Only</option>
                      <option value="no">Single Dept Only</option>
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
                      <span>Budget</span>
                      <span>Progress</span>
                      <span>Status</span>
                    </div>
                  </div>
                  <div className="divide-y max-h-96 overflow-y-auto">
                    {filteredProjects.map((project) => (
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
                            {project.crossDepartments && (
                              <span className="text-xs text-muted-foreground">
                                + {project.crossDepartments.join(', ')}
                              </span>
                            )}
                          </div>
                          <span>{project.department}</span>
                          <span className="font-medium">{project.budget}</span>
                          <div className="flex items-center gap-1">
                            <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                              <div 
                                className={`h-full transition-all ${
                                  project.progress >= 75 ? 'bg-green-500' :
                                  project.progress >= 50 ? 'bg-yellow-500' :
                                  project.progress >= 25 ? 'bg-blue-500' :
                                  'bg-gray-400'
                                }`}
                                style={{ width: `${project.progress}%` }}
                              />
                            </div>
                            <span className="text-xs text-muted-foreground">{project.progress}%</span>
                          </div>
                          <span className={`px-2 py-1 rounded-full text-center capitalize ${
                            project.status === 'active' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                            project.status === 'planned' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                            project.status === 'completed' ? 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400' :
                            'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                          }`}>
                            {project.status}
                          </span>
                        </div>
                      </div>
                    ))}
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
                        id: 'budget-it',
                        label: 'Total budget for IT?',
                        icon: '💰',
                        action: () => setConversationState({ message: "What is the total budget for IT department?" }),
                        variant: 'default'
                      },
                      {
                        id: 'cross-dept',
                        label: 'Cross-dept projects',
                        icon: '🔄',
                        action: () => setConversationState({ message: "List projects common across departments" }),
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
                    return 'List all cross-department projects';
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

      {/* Right Sidebar - Always show AI Insights */}
      {(showInsights || conversationState) && (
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
                onClick={() => setShowInsights(false)}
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