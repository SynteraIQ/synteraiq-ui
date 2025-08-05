'use client';

import React from 'react';
import IntegratedAssistant from '../../shared/components/IntegratedAssistant';
import { Plus, FileText, Upload, DollarSign, TrendingUp } from 'lucide-react';

// CapEx-specific flow options (limited to 3)
const capexFlowOptions = [
  {
    id: 'create-proposal',
    title: 'New Proposal',
    description: 'Start CapEx request',
    icon: <Plus />,
    gradient: 'bg-gradient-to-br from-orange-400 to-orange-600',
    href: '#new-proposal'
  },
  {
    id: 'upload-aop',
    title: 'Upload AOP',
    description: 'Import AOP data',
    icon: <Upload />,
    gradient: 'bg-gradient-to-br from-green-400 to-green-600',
    href: '/upload-aop'
  },
  {
    id: 'view-proposals',
    title: 'View Proposals',
    description: 'Browse all proposals',
    icon: <FileText />,
    gradient: 'bg-gradient-to-br from-blue-400 to-blue-600',
    href: '#proposals'
  }
];

export default function CombinedAssistantFlow() {
  return (
    <IntegratedAssistant
      apiUrl="/api/chat/capex"
      placeholder="Ask about CapEx proposals or choose an action..."
      gradient="from-orange-500 to-orange-600"
      flowOptions={capexFlowOptions}
      showInitialActions={true}
    />
  );
}