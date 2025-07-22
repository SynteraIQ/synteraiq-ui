'use client';

import ChatInterface from '../../components/chat/ChatInterface';

export default function ChatPage() {
  return (
    <div className="container mx-auto p-6">
      <div className="max-w-4xl mx-auto bg-white h-[calc(100vh-8rem)] rounded-lg shadow border">
        <div className="p-6 h-full">
          <ChatInterface 
            assistantId="capex-assistant"
            context="CapEx Assistant"
            className="h-full"
          />
        </div>
      </div>
    </div>
  );
} 