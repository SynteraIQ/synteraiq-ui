'use client';

import { Chat, ChatNavbar, ChatSidebar, DEFAULT_AGENT, useChatProvider } from "@synteraiq/design-system";
import { CapexAgent } from "./finance/capex";


export default function ChatComponent() {
  const agents = [
    DEFAULT_AGENT,
    CapexAgent
  ]

  const { selectedAgent, setSelectedAgent, messages, isLoading, sendMessage } = useChatProvider();
  return (
    <div className="flex flex-col h-full overflow-hidden">
      <ChatNavbar title="AI Assistant" agents={agents} selectedAgent={selectedAgent} onSelectAgent={setSelectedAgent} />
      <div className="flex flex-1 min-h-0">
        <ChatSidebar histories={[]} selectedHistory={undefined} onNewHistory={() => {}} onSelectHistory={() => {}} />
        <Chat />
      </div>
    </div>
  );
}