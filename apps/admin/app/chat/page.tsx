'use client';

import ChatComponent from './ChatComponent';
import { ChatProvider } from "@synteraiq/design-system/components/ai-chat/ChatProvider";

export default function ChatPage() {
  return (
    <ChatProvider>
      <ChatComponent />
    </ChatProvider>
  );
}