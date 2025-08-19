'use client';

import ChatComponent from './ChatComponent';
import { ChatProvider } from "@synteraiq/design-system/components/ai-chat/ChatProvider";
import { useMutateChatMessage } from '@/src/features/chat/api/useMutateChatMessage';

export default function ChatPage() {
  const chatMutation = useMutateChatMessage();

  const handleFetch = async (params: {
    message: string;
    agent_type: string;
    session_id?: string;
    context?: any;
  }) => {
    const data = await chatMutation.mutateAsync(params);
    return data;
  };

  return (
    <ChatProvider handleFetch={handleFetch}>
      <ChatComponent />
    </ChatProvider>
  );
}