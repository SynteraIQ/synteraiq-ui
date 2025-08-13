'use client';

import { ChatContainer } from './ChatContainer';
import { useChatProvider } from './ChatProvider';

export function Chat() {
  const { selectedAgent, messages, isLoading, sendMessage, appendMessage, setIsLoading } = useChatProvider();
  return (
    <ChatContainer
      agent={selectedAgent}
      messages={messages}
      isLoading={isLoading}
      sendMessage={sendMessage}
      appendMockMessage={appendMessage}
      setIsLoading={setIsLoading}
    />
  );
}