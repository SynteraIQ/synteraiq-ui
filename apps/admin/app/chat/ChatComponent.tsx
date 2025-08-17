'use client';

import { Chat, useChat, ActionSuggestions } from "@synteraiq/design-system";
import { useSearchParams } from 'next/navigation';
import { useEffect } from 'react';
import { useAopAgent } from "./finance/aop/useAopAgent";
import { useCapexAssistant } from "./finance/capex/useCapexAsssistant";


export default function ChatComponent() {

  const { CapexAgent } = useCapexAssistant();
  const { AopAgent } = useAopAgent();
  const searchParams = useSearchParams();
  const agentParam = searchParams.get('agent');
  const { selectedAgent, setSelectedAgent, setAgents, DEFAULT_AGENT, clearMessages, setAvailableModels } = useChat();

  const agents = [
    DEFAULT_AGENT,
    CapexAgent,
    AopAgent
  ]

  const models = [
    'Claude Opus 4.1',
    'Claude Sonnet 3.5',
    'Gpt 4o',
  ]

  useEffect(() => {
    setAgents(agents);
    setAvailableModels(models);
  }, []);


  useEffect(() => {
    console.log("agentParam", agentParam);
    if (agentParam) {
      const agent = agents.find(a => a.mode.toLowerCase() === agentParam.toLowerCase());
      console.log("agent", agent);
      if (agent) {
        setSelectedAgent(agent);
      }
    }
  }, [agentParam]);

  useEffect(() => {
    clearMessages();
  }, [selectedAgent]);
  
  return (
    <div className="flex flex-col h-full overflow-hidden bg-white">
      <div className="flex flex-1 min-h-0">
        <Chat />
      </div>
      
      {/* Chat Suggestions - shown at bottom */}
      <div className="border-t bg-background p-4">
        <ActionSuggestions 
          title="Try asking:"
          suggestions={[
            {
              id: 'capex-help',
              label: 'Help me create a CapEx proposal',
              icon: '📄',
              action: () => window.location.href = '/finance/capex/proposal',
              variant: 'primary'
            },
            {
              id: 'approval-status',
              label: 'Check my approval status',
              icon: '✅',
              action: () => window.location.href = '/approvals',
              variant: 'default'
            },
            {
              id: 'project-help',
              label: 'Show me project analytics',
              icon: '📈',
              action: () => window.location.href = '/analytics',
              variant: 'default'
            },
            {
              id: 'upload-help',
              label: 'Help with document upload',
              icon: '📁',
              action: () => window.location.href = '/upload-aop',
              variant: 'default'
            }
          ]}
        />
      </div>
    </div>
  );
}