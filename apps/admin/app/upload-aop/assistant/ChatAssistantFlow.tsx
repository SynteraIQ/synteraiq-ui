'use client';

import React from 'react';
import ChatAssistant from '../../../shared/components/ChatAssistant';

export default function ChatAssistantFlow() {
  return (
    <ChatAssistant
      apiUrl="/api/chat/upload"
      placeholder="Ask about AOP file upload, formats, or validation..."
      gradient="from-blue-500 to-blue-600"
    />
  );
}