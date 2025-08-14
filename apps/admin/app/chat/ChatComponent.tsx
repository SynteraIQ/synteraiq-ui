'use client';

import { Chat, DEFAULT_AGENT, useChatProvider } from "@synteraiq/design-system";
import { useSearchParams } from 'next/navigation';
import { useEffect } from 'react';
import { useAopAgent } from "./finance/aop/useAopAgent";
import { useCapexAssistant } from "./finance/capex/useCapexAsssistant";


export default function ChatComponent() {

  const { CapexAgent } = useCapexAssistant();
  const { AopAgent } = useAopAgent();
  const searchParams = useSearchParams();
  const agentParam = searchParams.get('agent');

  const agents = [
    DEFAULT_AGENT,
    CapexAgent,
    AopAgent
  ]

  const { selectedAgent, setSelectedAgent, clearMessages } = useChatProvider();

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
    <div className="flex flex-col h-full overflow-hidden">
      <div className="flex flex-1 min-h-0">
        <Chat />
      </div>
    </div>
  );
}