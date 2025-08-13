'use client';

import { ChatContainer } from './ChatContainer';
import { useChatProvider } from './ChatProvider';

export function Chat() {
  const { selectedAgent, messages, isLoading, sendMessage } = useChatProvider();
  return (
    <ChatContainer
      agent={selectedAgent}
      messages={messages}
      isLoading={isLoading}
      sendMessage={sendMessage}
    />
  );
}