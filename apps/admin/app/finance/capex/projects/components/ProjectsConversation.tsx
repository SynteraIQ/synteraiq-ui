'use client';

import React, { useState, useEffect, useRef } from 'react';
import { 
  Button,
  Card,
  ActionSuggestions
} from '@synteraiq/design-system';
import { 
  FolderOpen,
  Send
} from 'lucide-react';
import { ProjectsList } from './ProjectsList';

interface ProjectsConversationProps {
  onState?: (state: any, sessionId?: string) => void;
  onProjectSelect?: (project: any) => void;
  seedMessage?: string;
  initialSessionId?: string;
  onBackToDashboard?: () => void;
  projects?: any[];
}

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  data?: any;
  suggestions?: any[];
  isLoading?: boolean;
  component?: 'projects_list';
}

const ProjectsConversation: React.FC<ProjectsConversationProps> = ({
  onState,
  onProjectSelect,
  seedMessage,
  initialSessionId,
  onBackToDashboard,
  projects = []
}) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showProjectsList, setShowProjectsList] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [sessionId] = useState(initialSessionId || `projects:${crypto.randomUUID()}`);
  const processedSeedRef = useRef<string | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    // Only process seed message if it's different from the last processed one
    if (seedMessage && seedMessage !== processedSeedRef.current) {
      processedSeedRef.current = seedMessage;
      handleSendMessage(seedMessage);
    }
  }, [seedMessage]);

  const handleSendMessage = async (message?: string) => {
    const messageText = message || inputValue.trim();
    if (!messageText) return;

    const newMessage: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content: messageText,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, newMessage]);
    setInputValue('');
    setIsLoading(true);

    // Simulate AI response
    setTimeout(() => {
      const response = generateAIResponse(messageText);
      if (response) {
        setMessages(prev => [...prev, response]);
      }
      setIsLoading(false);
      
      if (response?.data) {
        onState?.(response.data, sessionId);
      }
    }, 1500);
  };

  const generateAIResponse = (message: string): Message | null => {
    const lowerMessage = message.toLowerCase();
    
    // Handle view all projects request
    if (lowerMessage.includes('view all') || lowerMessage.includes('show all projects') || lowerMessage.includes('all projects')) {
      setShowProjectsList(true);
      return null; // Don't add a message, just show the list
    }
    
    // Handle project-specific queries
    if (lowerMessage.includes('prj-') || lowerMessage.includes('project prj') || lowerMessage.includes('tell me about project')) {
      // Try to extract project ID from message
      const projectIdMatch = message.match(/([A-Z0-9]+): /i) || message.match(/PRJ-\d{3}/i);
      const projectId = projectIdMatch ? projectIdMatch[1] || projectIdMatch[0] : 'PRJ-001';
      
      // Try to find actual project data
      const project = projects.find((p: any) => p.id === projectId);
      
      // Project overview (when clicking on a project)
      if (lowerMessage.includes('tell me about')) {
        // Use actual project data if available
        const content = project ? 
          `**${project.id}: ${project.name}**\n\n` +
          `📊 **Budget:** ${project.budget}\n` +
          (project.progress ? `📈 **Progress:** ${project.progress}%\n` : '') +
          `🏢 **Department:** ${project.department}\n` +
          `👤 **Owner:** ${project.owner || 'Project Manager'}\n` +
          `📅 **Timeline:** ${project.startDate} - ${project.endDate}\n` +
          (project.type ? `📁 **Type:** ${project.type}\n` : '') +
          (project.nature ? `🔧 **Nature:** ${project.nature}\n` : '') +
          (project.priority ? `⚡ **Priority:** ${project.priority}\n` : '') +
          (project.description ? `\n**Description:** ${project.description}\n` : '') +
          `\n**Current Status:** ${project.status}\n\n` +
          `What would you like to know more about this project?`
          :
          `**${projectId}: Cloud Infrastructure Upgrade**\n\n📊 **Budget:** ₹75L\n📈 **Progress:** 45%\n🏢 **Department:** IT (+ Security, Operations)\n👤 **Owner:** John Doe\n📅 **Timeline:** Jan 2024 - Jun 2024\n\n**Current Status:** Active - Implementation phase\n\nWhat would you like to know more about this project?`;
        
        return {
          id: crypto.randomUUID(),
          role: 'assistant',
          content,
          timestamp: new Date(),
          suggestions: [
            {
              id: 'budget-details',
              label: 'Budget breakdown',
              icon: '💰',
              action: () => handleSendMessage(`Show budget breakdown for ${projectId}`),
              variant: 'primary'
            },
            {
              id: 'milestones',
              label: 'View milestones',
              icon: '📍',
              action: () => handleSendMessage(`Show milestones for ${projectId}`),
              variant: 'default'
            },
            {
              id: 'timeline',
              label: 'Detailed timeline',
              icon: '📅',
              action: () => handleSendMessage(`What is the timeline for ${projectId}?`),
              variant: 'default'
            },
            {
              id: 'dependencies',
              label: 'Dependencies',
              icon: '🔗',
              action: () => handleSendMessage(`What are the dependencies for ${projectId}?`),
              variant: 'default'
            },
            {
              id: 'back',
              label: 'Back to projects',
              icon: '←',
              action: () => onBackToDashboard?.(),
              variant: 'secondary'
            }
          ]
        };
      }
      
      if (lowerMessage.includes('budget breakdown') || lowerMessage.includes('budget details')) {
        return {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: `Budget breakdown for ${projectId}:\n\n• Total Allocated: ₹75L\n• Utilized: ₹34L (45%)\n• Committed: ₹15L (20%)\n• Available: ₹26L (35%)\n\nQuarterly distribution:\n• Q1: ₹20L\n• Q2: ₹25L\n• Q3: ₹20L\n• Q4: ₹10L`,
          timestamp: new Date(),
          suggestions: [
            {
              id: 'milestones',
              label: 'View milestones',
              icon: '📍',
              action: () => handleSendMessage(`Show milestones for ${projectId}`),
              variant: 'primary'
            },
            {
              id: 'timeline',
              label: 'Project timeline',
              icon: '📅',
              action: () => handleSendMessage(`What is the timeline for ${projectId}?`),
              variant: 'default'
            },
            {
              id: 'compare',
              label: 'Compare with others',
              icon: '📊',
              action: () => handleSendMessage('Compare this project budget with similar projects'),
              variant: 'default'
            },
            {
              id: 'back',
              label: 'Back to dashboard',
              icon: '←',
              action: () => onBackToDashboard?.(),
              variant: 'secondary'
            }
          ]
        };
      }
      
      if (lowerMessage.includes('milestone')) {
        return {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: `Milestones for ${projectId}:\n\n✅ Planning - Completed (Jan 15)\n🔄 Implementation - In Progress (45% - Mar 1)\n⏳ Testing - Planned (May 1)\n⏳ Deployment - Planned (Jun 15)\n\nOverall Progress: 45%`,
          timestamp: new Date(),
          suggestions: [
            {
              id: 'dependencies',
              label: 'View dependencies',
              icon: '🔗',
              action: () => handleSendMessage(`What are the dependencies for ${projectId}?`),
              variant: 'primary'
            },
            {
              id: 'risks',
              label: 'Risk assessment',
              icon: '⚠️',
              action: () => handleSendMessage(`Show risk assessment for ${projectId}`),
              variant: 'default'
            },
            {
              id: 'back-to-project',
              label: 'Back to project details',
              icon: '📁',
              action: () => handleSendMessage(`Tell me about project ${projectId}`),
              variant: 'default'
            },
            {
              id: 'back',
              label: 'Back to dashboard',
              icon: '←',
              action: () => onBackToDashboard?.(),
              variant: 'secondary'
            }
          ]
        };
      }
    }
    
    // Total budget query
    if (lowerMessage.includes('total budget')) {
      return {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: 'The total budget allocated across all projects from uploaded AOPs is ₹4.8Cr.\n\nBreakdown by fiscal year:\n• FY2025: ₹4.45Cr (4 projects)\n• FY2024: ₹35L (1 project)',
        timestamp: new Date(),
        data: {
          action: 'total_budget',
          total: '₹4.8Cr',
          breakdown: {
            FY2025: '₹4.45Cr',
            FY2024: '₹35L'
          }
        },
        suggestions: [
          {
            id: 'dept-breakdown',
            label: 'Show by department',
            icon: '🏢',
            action: () => handleSendMessage('Show budget breakdown by department'),
            variant: 'primary'
          },
          {
            id: 'largest-projects',
            label: 'Largest projects',
            icon: '📊',
            action: () => handleSendMessage('What are the largest projects by budget?'),
            variant: 'default'
          },
          {
            id: 'back',
            label: 'Back to dashboard',
            icon: '←',
            action: () => onBackToDashboard?.(),
            variant: 'secondary'
          }
        ]
      };
    }

    // Department budget query
    if (lowerMessage.includes('budget') && (lowerMessage.includes('it') || lowerMessage.includes('department'))) {
      return {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: 'Department-wise budget allocation:\n\n• IT: ₹2.75Cr (2 projects)\n• Facilities: ₹1.2Cr (1 project)\n• Security: ₹50L (1 project)\n• Marketing: ₹35L (1 project)',
        timestamp: new Date(),
        data: {
          action: 'department_budget',
          departments: [
            { name: 'IT', budget: '₹2.75Cr', projects: 2 },
            { name: 'Facilities', budget: '₹1.2Cr', projects: 1 },
            { name: 'Security', budget: '₹50L', projects: 1 },
            { name: 'Marketing', budget: '₹35L', projects: 1 }
          ]
        },
        suggestions: [
          {
            id: 'it-projects',
            label: 'View IT projects',
            icon: '🖥️',
            action: () => handleSendMessage('Show all IT department projects'),
            variant: 'primary'
          },
          {
            id: 'cross-dept',
            label: 'Cross-dept projects',
            icon: '🔄',
            action: () => handleSendMessage('Show cross-department projects'),
            variant: 'default'
          },
          {
            id: 'highest-budget',
            label: 'Highest budget dept',
            icon: '💰',
            action: () => handleSendMessage('Which department has the highest budget?'),
            variant: 'default'
          },
          {
            id: 'back',
            label: 'Back to dashboard',
            icon: '←',
            action: () => onBackToDashboard?.(),
            variant: 'secondary'
          }
        ]
      };
    }

    // Cross-department projects
    if (lowerMessage.includes('cross') || lowerMessage.includes('common')) {
      return {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: 'Cross-department projects:',
        timestamp: new Date(),
        data: {
          action: 'cross_dept',
          projects: [
            { 
              id: 'PRJ-001', 
              name: 'Cloud Infrastructure Upgrade',
              mainDept: 'IT',
              crossDepts: ['Security', 'Operations'],
              budget: '₹75L'
            },
            { 
              id: 'PRJ-005', 
              name: 'Data Center Migration',
              mainDept: 'IT',
              crossDepts: ['Operations'],
              budget: '₹2Cr'
            }
          ]
        }
      };
    }

    // Active projects
    if (lowerMessage.includes('active')) {
      return {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: 'There are 3 active projects:',
        timestamp: new Date(),
        data: {
          action: 'active_projects',
          projects: [
            { id: 'PRJ-001', name: 'Cloud Infrastructure Upgrade', budget: '₹75L', progress: 45 },
            { id: 'PRJ-002', name: 'Security Enhancement Program', budget: '₹50L', progress: 30 },
            { id: 'PRJ-005', name: 'Data Center Migration', budget: '₹2Cr', progress: 60 }
          ]
        }
      };
    }

    // Timeline query
    if (lowerMessage.includes('timeline') || lowerMessage.includes('schedule')) {
      return {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: 'Project Timeline Overview:\n\n📅 Q1 2024:\n• Cloud Infrastructure (Jan-Jun)\n• Security Enhancement (Feb-Dec)\n• Data Center Migration (Jan-Aug)\n\n📅 Q2 2024:\n• Office Renovation (Apr-Sep)',
        timestamp: new Date(),
        data: {
          action: 'timeline',
          quarters: {
            Q1: ['Cloud Infrastructure', 'Security Enhancement', 'Data Center Migration'],
            Q2: ['Office Renovation']
          }
        }
      };
    }

    // Progress overview
    if (lowerMessage.includes('progress')) {
      return {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: 'Project Progress Summary:\n\n✅ Completed: 1 project (20%)\n🟡 In Progress: 3 projects (60%)\n🔵 Planned: 1 project (20%)\n\nAverage completion: 47%',
        timestamp: new Date(),
        data: {
          action: 'progress_overview',
          summary: {
            completed: 1,
            inProgress: 3,
            planned: 1,
            avgCompletion: '47%'
          }
        }
      };
    }

    // Default response
    return {
      id: crypto.randomUUID(),
      role: 'assistant',
      content: 'I can help you analyze projects from uploaded AOPs. What would you like to know?',
      timestamp: new Date(),
      suggestions: [
        {
          id: 'total-budget',
          label: 'Total budget overview',
          icon: '💰',
          action: () => handleSendMessage('What is the total budget allocated?'),
          variant: 'primary'
        },
        {
          id: 'by-dept',
          label: 'Department breakdown',
          icon: '🏢',
          action: () => handleSendMessage('Show budget by department'),
          variant: 'default'
        },
        {
          id: 'cross-dept',
          label: 'Cross-dept projects',
          icon: '🔄',
          action: () => handleSendMessage('Show cross-department projects'),
          variant: 'default'
        },
        {
          id: 'active',
          label: 'Active projects',
          icon: '✅',
          action: () => handleSendMessage('Show active projects'),
          variant: 'default'
        },
        {
          id: 'back',
          label: 'Back to dashboard',
          icon: '←',
          action: () => onBackToDashboard?.(),
          variant: 'secondary'
        }
      ]
    };
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };
  
  // Simple markdown to HTML converter
  const renderMarkdown = (text: string) => {
    // Convert bold text
    let html = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    // Convert line breaks
    html = html.replace(/\n/g, '<br />');
    return html;
  };

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Header */}
      <div className="border-b px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-br from-cyan-500/20 to-cyan-600/20 rounded-lg">
            <FolderOpen className="h-5 w-5 text-cyan-600" />
          </div>
          <div>
            <h2 className="text-lg font-semibold">Projects IQ Assistant</h2>
            <p className="text-xs text-muted-foreground">
              AI-powered project analysis from AOPs
            </p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
        {/* Show Projects List when requested */}
        {showProjectsList && (
          <div key="projects-list" className="w-full animate-in fade-in slide-in-from-bottom-2 duration-300">
            <ProjectsList 
              projects={projects}
              searchable={true}
              selectedProjectId={null}
              onProjectClick={(projectId) => {
                const project = projects.find((p: any) => p.id === projectId);
                if (project) {
                  // Add milestones and budget breakdown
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
                  onProjectSelect?.(projectWithDetails);
                  setShowProjectsList(false); // Hide list after selection
                  handleSendMessage(`Tell me about project ${project.id}: ${project.name}`);
                }
              }}
              onBackToDashboard={() => {
                setShowProjectsList(false);
                onBackToDashboard?.();
              }}
            />
            
            {/* Contextual Action Suggestions - Google Chat Style */}
            <div className="mt-4 animate-in fade-in slide-in-from-bottom-2 duration-500">
              <Card className="p-3 bg-muted/30 border-border/50">
                <ActionSuggestions 
                  title="Quick actions:"
                  suggestions={[
                    {
                      id: 'back-dashboard',
                      label: 'Back to Dashboard',
                      icon: '⬅️',
                      action: () => {
                        setShowProjectsList(false);
                        onBackToDashboard?.();
                      },
                      variant: 'secondary'
                    },
                    {
                      id: 'budget-analysis',
                      label: 'Budget Analysis',
                      icon: '💰',
                      action: () => {
                        setShowProjectsList(false);
                        handleSendMessage('Show me budget breakdown by department');
                      },
                      variant: 'default'
                    },
                    {
                      id: 'cross-dept',
                      label: 'Cross-Dept Projects',
                      icon: '🔄',
                      action: () => {
                        setShowProjectsList(false);
                        handleSendMessage('Show cross-department projects');
                      },
                      variant: 'default'
                    },
                    {
                      id: 'timeline',
                      label: 'Project Timelines',
                      icon: '📅',
                      action: () => {
                        setShowProjectsList(false);
                        handleSendMessage('Show project timelines');
                      },
                      variant: 'default'
                    },
                    {
                      id: 'export',
                      label: 'Export to Excel',
                      icon: '📊',
                      action: () => {
                        console.log('Export projects to Excel');
                      },
                      variant: 'secondary'
                    }
                  ]}
                />
              </Card>
            </div>
          </div>
        )}

        {/* Regular messages */}
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] ${
                message.role === 'user'
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted'
              } rounded-lg px-4 py-3`}
            >
              <div 
                className="text-sm" 
                dangerouslySetInnerHTML={{ __html: renderMarkdown(message.content) }}
              />
              
              {/* Data visualization for other project lists */}
              {message.data?.projects && message.data?.action !== 'show_projects_list' && (
                <div className="mt-3 space-y-2">
                  {message.data.projects.map((project: any) => (
                    <Card 
                      key={project.id}
                      className="p-3 cursor-pointer hover:bg-accent/50 transition-colors"
                      onClick={() => onProjectSelect?.(project)}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="font-medium text-sm">{project.id}</div>
                          <div className="text-xs opacity-80">{project.name}</div>
                          {project.crossDepts && (
                            <div className="text-xs opacity-60 mt-1">
                              {project.mainDept} + {project.crossDepts.join(', ')}
                            </div>
                          )}
                        </div>
                        <div className="text-right">
                          <div className="font-medium text-sm">{project.budget}</div>
                          {project.progress !== undefined && (
                            <div className="text-xs opacity-80">{project.progress}%</div>
                          )}
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}

              {/* Department breakdown */}
              {message.data?.departments && (
                <div className="mt-3 space-y-2">
                  {message.data.departments.map((dept: any) => (
                    <div key={dept.name} className="flex justify-between p-2 bg-background/50 rounded">
                      <div>
                        <span className="font-medium text-sm">{dept.name}</span>
                        <span className="text-xs opacity-60 ml-2">({dept.projects} projects)</span>
                      </div>
                      <span className="font-medium text-sm">{dept.budget}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Suggestions */}
              {message.suggestions && message.suggestions.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {message.suggestions.map((suggestion: any) => (
                    <Button
                      key={suggestion.id}
                      variant="outline"
                      size="sm"
                      onClick={suggestion.action}
                      className="text-xs"
                    >
                      <span className="mr-1">{suggestion.icon}</span>
                      {suggestion.label}
                    </Button>
                  ))}
                </div>
              )}

              <div className="text-xs opacity-60 mt-2">
                {formatTime(message.timestamp)}
              </div>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-muted rounded-lg px-4 py-3">
              <div className="flex gap-1">
                <span className="animate-pulse">●</span>
                <span className="animate-pulse animation-delay-200">●</span>
                <span className="animate-pulse animation-delay-400">●</span>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="border-t px-6 py-4">
        <div className="flex gap-2">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
            placeholder="Ask about projects, budgets, or departments..."
            className="flex-1 px-4 py-2 border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/20"
            disabled={isLoading}
          />

          <Button
            onClick={() => handleSendMessage()}
            disabled={!inputValue.trim() || isLoading}
            className="shrink-0"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>

        {/* Quick actions */}
        {messages.length === 0 && (
          <div className="mt-3">
            <ActionSuggestions
              title="Quick actions:"
              suggestions={[
                {
                  id: 'total-budget',
                  label: 'Total budget',
                  icon: '💰',
                  action: () => handleSendMessage('What is the total budget allocated?'),
                  variant: 'primary'
                },
                {
                  id: 'dept-budget',
                  label: 'Department budgets',
                  icon: '🏢',
                  action: () => handleSendMessage('Show budget by department'),
                  variant: 'default'
                },
                {
                  id: 'cross-dept',
                  label: 'Cross-dept projects',
                  icon: '🔄',
                  action: () => handleSendMessage('Show cross-department projects'),
                  variant: 'default'
                },
                {
                  id: 'progress',
                  label: 'Progress overview',
                  icon: '📊',
                  action: () => handleSendMessage('Show project progress overview'),
                  variant: 'default'
                }
              ]}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default ProjectsConversation;