'use client';

import React from 'react';
import ApprovalAssistant from '../../../shared/components/ApprovalAssistant';

export default function ChatAssistantFlow() {
  return (
    <ApprovalAssistant
      apiUrl="/api/chat/approvals"
      placeholder="Ask about approval status, workflows, or pending items..."
      gradient="from-green-500 to-green-600"
      useMockData={true}
    />
  );
}