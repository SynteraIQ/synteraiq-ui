'use client';

import React from 'react';
import ChatAssistant from '../../../shared/components/ChatAssistant';

const analyticsMockResponses = {
  'budget': 'Based on current data, your total budget utilization is at 70.8%. You have $350,000 remaining from the allocated $1.2M budget. The IT department shows the highest spending at $650,000.',
  'project': 'You currently have 5 active projects. 3 are in progress and 2 have been completed. The Cloud Infrastructure Upgrade is at 71.1% budget utilization, while Manufacturing Equipment is at 80%.',
  'trend': 'Spending trends show a steady increase over the past 3 months: April ($180,000), May ($220,000), and June ($280,000). This represents a 55% increase from April to June.',
  'approval': 'Your approval metrics look healthy with a 100% approval rate. Average response time is 1.5 days, which is below the target of 3 days.',
  'metric': 'Key metrics for this period:\n• Total Projects: 5\n• Budget Utilization: 70.8%\n• Pending Approvals: 2\n• Average Response Time: 1.5 days',
  'help': 'I can help you with:\n• Budget analysis and utilization\n• Project status and metrics\n• Spending trends and patterns\n• Approval workflows and timing\n• Department-wise breakdowns\n\nWhat would you like to explore?'
};

export default function ChatAssistantFlow() {
  return (
    <ChatAssistant
      apiUrl="/api/chat/analytics"
      placeholder="Ask about analytics, metrics, or insights..."
      gradient="from-purple-500 to-purple-600"
      useMockData={true}
      mockResponses={analyticsMockResponses}
    />
  );
}