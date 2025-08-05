'use client';

import React from 'react';
import ChatAssistant from '../../shared/components/ChatAssistant';

export default function ChatAssistantFlow() {
  return (
    <ChatAssistant
      apiUrl="/api/chat/capex"
      placeholder="Ask about CapEx proposals, budgets, or AOP projects..."
      gradient="from-orange-500 to-orange-600"
    />
  );
}