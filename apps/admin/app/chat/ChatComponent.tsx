'use client';

import { Chat, useChat, ActionSuggestions, Card, Badge, Button } from "@synteraiq/design-system";
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useAopAgent } from "./finance/aop/useAopAgent";
import { useCapexAssistant } from "./finance/capex/useCapexAsssistant";
import { 
  MessageSquare, 
  Sparkles, 
  FileText, 
  TrendingUp,
  Send,
  Settings,
  ChevronRight,
  Bot,
  Brain,
  Calculator,
  CheckCircle2,
  Upload
} from 'lucide-react';

export default function ChatComponent() {
  const { CapexAgent } = useCapexAssistant();
  const { AopAgent } = useAopAgent();
  const searchParams = useSearchParams();
  const agentParam = searchParams.get('agent');
  const { selectedAgent, setSelectedAgent, setAgents, DEFAULT_AGENT, clearMessages, setAvailableModels } = useChat();
  const [isExpanded, setIsExpanded] = useState(false);

  const agents = [
    DEFAULT_AGENT,
    CapexAgent,
    AopAgent
  ];

  const models = [
    'Claude Opus 4.1',
    'Claude Sonnet 3.5',
    'Gpt 4o',
  ];

  // Agent icons and colors
  const agentConfig = {
    'General': { 
      icon: MessageSquare, 
      color: 'from-blue-500 to-cyan-500',
      bgColor: 'bg-blue-50 dark:bg-blue-950/20',
      borderColor: 'border-blue-200 dark:border-blue-800'
    },
    'CapEx': { 
      icon: Calculator, 
      color: 'from-purple-500 to-pink-500',
      bgColor: 'bg-purple-50 dark:bg-purple-950/20',
      borderColor: 'border-purple-200 dark:border-purple-800'
    },
    'AOP': { 
      icon: TrendingUp, 
      color: 'from-green-500 to-emerald-500',
      bgColor: 'bg-green-50 dark:bg-green-950/20',
      borderColor: 'border-green-200 dark:border-green-800'
    }
  };

  useEffect(() => {
    setAgents(agents);
    setAvailableModels(models);
  }, []);

  useEffect(() => {
    if (agentParam) {
      const agent = agents.find(a => a.mode.toLowerCase() === agentParam.toLowerCase());
      if (agent) {
        setSelectedAgent(agent);
      }
    }
  }, [agentParam]);

  useEffect(() => {
    clearMessages();
  }, [selectedAgent]);

  const getAgentConfig = (agentMode: string) => {
    return agentConfig[agentMode as keyof typeof agentConfig] || agentConfig['General'];
  };

  const currentAgentConfig = getAgentConfig(selectedAgent?.mode || 'General');
  const AgentIcon = currentAgentConfig.icon;
  
  return (
    <div className="flex flex-col h-full bg-gradient-to-br from-gray-50 via-white to-gray-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
      {/* Enhanced Header */}
      <div className="border-b bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {/* Agent Icon */}
              <div className={`h-10 w-10 rounded-xl bg-gradient-to-br ${currentAgentConfig.color} flex items-center justify-center shadow-lg`}>
                <AgentIcon className="h-5 w-5 text-white" />
              </div>
              
              {/* Title and Agent Selector */}
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                    AI Assistant
                  </h1>
                  <Badge variant="secondary" className="text-xs">
                    <Sparkles className="h-3 w-3 mr-1" />
                    {selectedAgent?.mode || 'General'}
                  </Badge>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-0.5">
                  {selectedAgent?.mode === 'CapEx' && 'Capital expenditure proposals and analysis'}
                  {selectedAgent?.mode === 'AOP' && 'Annual operating plan management'}
                  {selectedAgent?.mode === 'General' && 'General assistance and information'}
                </p>
              </div>
            </div>

            {/* Agent Switch Buttons */}
            <div className="flex items-center gap-2">
              {agents.map((agent) => {
                const config = getAgentConfig(agent.mode);
                const Icon = config.icon;
                const isActive = selectedAgent?.mode === agent.mode;
                
                return (
                  <Button
                    key={agent.mode}
                    variant={isActive ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedAgent(agent)}
                    className={`
                      ${isActive ? 
                        'bg-gradient-to-r ' + config.color + ' text-white border-0 shadow-md' : 
                        'hover:bg-gray-50 dark:hover:bg-gray-800'
                      }
                    `}
                  >
                    <Icon className="h-4 w-4 mr-1.5" />
                    {agent.mode}
                  </Button>
                );
              })}
              
              <Button
                variant="ghost"
                size="sm"
                className="ml-2"
              >
                <Settings className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Chat Container */}
      <div className="flex-1 flex flex-col min-h-0 relative">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-[0.02] dark:opacity-[0.01]">
          <div className="absolute inset-0" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%239C92AC' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }} />
        </div>

        {/* Chat Messages Area */}
        <div className="flex-1 relative">
          <div className="absolute inset-0 px-4 py-4">
            <Card className="h-full border-0 shadow-sm bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm">
              <div className="h-full flex flex-col">
                <Chat />
              </div>
            </Card>
          </div>
        </div>

        {/* Quick Actions Footer */}
        <div className="border-t bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm">
          <div className="px-6 py-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-yellow-500" />
                Quick Actions
              </h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsExpanded(!isExpanded)}
                className="text-gray-500"
              >
                <ChevronRight className={`h-4 w-4 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
              </Button>
            </div>

            {/* Suggestion Cards */}
            <div className={`grid grid-cols-2 md:grid-cols-4 gap-3 ${!isExpanded && 'md:grid-cols-4'}`}>
              {[
                {
                  id: 'capex-create',
                  title: 'Create Proposal',
                  description: 'Start a new CapEx request',
                  icon: FileText,
                  color: 'from-purple-500 to-pink-500',
                  bgColor: 'bg-purple-50 dark:bg-purple-950/20',
                  action: () => window.location.href = '/finance/capex/proposals'
                },
                {
                  id: 'approval-check',
                  title: 'Check Approvals',
                  description: 'View approval status',
                  icon: CheckCircle2,
                  color: 'from-green-500 to-emerald-500', 
                  bgColor: 'bg-green-50 dark:bg-green-950/20',
                  action: () => window.location.href = '/finance/capex/approvals'
                },
                {
                  id: 'analytics-view',
                  title: 'View Analytics',
                  description: 'Project insights',
                  icon: TrendingUp,
                  color: 'from-blue-500 to-cyan-500',
                  bgColor: 'bg-blue-50 dark:bg-blue-950/20',
                  action: () => window.location.href = '/finance/capex/analytics'
                },
                {
                  id: 'aop-upload',
                  title: 'Upload AOP',
                  description: 'Import AOP files',
                  icon: Upload,
                  color: 'from-orange-500 to-red-500',
                  bgColor: 'bg-orange-50 dark:bg-orange-950/20',
                  action: () => window.location.href = '/finance/capex/aop'
                }
              ].slice(0, isExpanded ? 4 : 4).map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={item.action}
                    className={`
                      group relative p-3 rounded-xl border transition-all duration-200
                      ${item.bgColor} border-gray-200 dark:border-gray-800
                      hover:shadow-md hover:scale-[1.02] hover:border-gray-300 dark:hover:border-gray-700
                    `}
                  >
                    <div className="flex flex-col items-start gap-2">
                      <div className={`h-8 w-8 rounded-lg bg-gradient-to-br ${item.color} flex items-center justify-center shadow-sm`}>
                        <Icon className="h-4 w-4 text-white" />
                      </div>
                      <div className="text-left">
                        <h4 className="text-sm font-medium text-gray-900 dark:text-gray-100">
                          {item.title}
                        </h4>
                        <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Example Prompts */}
            {isExpanded && (
              <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-800">
                <p className="text-xs font-medium text-gray-500 dark:text-gray-500 mb-2">
                  Try asking:
                </p>
                <div className="flex flex-wrap gap-2">
                  {[
                    "What's my budget utilization?",
                    "Show pending approvals",
                    "Create IT equipment proposal",
                    "Analyze Q4 spending"
                  ].map((prompt) => (
                    <Badge
                      key={prompt}
                      variant="outline"
                      className="cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                    >
                      {prompt}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}