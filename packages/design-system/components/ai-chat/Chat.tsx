'use client';

import { ChatContainer } from './ChatContainer';
import { useChat } from './ChatProvider';

export function Chat() {
  const { agents, selectedAgent, setSelectedAgent, selectedModel, setSelectedModel, messages,
    isLoading, sendMessage, appendMessage, setIsLoading, availableModels } = useChat();
  return (
    <ChatContainer
      agents={agents}
      selectedAgent={selectedAgent}
      selectedModel={selectedModel}
      availableModels={availableModels}
      messages={messages}
      isLoading={isLoading}
      sendMessage={sendMessage}
      appendMockMessage={appendMessage}
      setIsLoading={setIsLoading}
      setSelectedAgent={setSelectedAgent}
      setSelectedModel={setSelectedModel}
    />
  );
}