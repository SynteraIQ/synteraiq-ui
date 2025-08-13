'use client';

import { ChatContainer } from './ChatContainer';
import { useChatProvider } from './ChatProvider';

export function Chat() {
  const { agent, messages, isLoading, sendMessage } = useChatProvider();
  return (
    <ChatContainer
      agent={agent}
      messages={messages}
      isLoading={isLoading}
      sendMessage={sendMessage}
    />
  );
}