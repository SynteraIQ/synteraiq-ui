'use client';

import { Chat } from "@synteraiq/design-system";
import { useChatProvider } from "@synteraiq/design-system/components/ai-chat/ChatProvider";

export default function ChatComponent() {
    const { agent, messages, isLoading, sendMessage } = useChatProvider();
  return (
    <Chat />
  );
}