'use client';

import { Flow, FlowHeader } from '@synteraiq/design-system';
import React, { useState } from 'react';
import { navigationFlowOptions } from '../../../shared/flows/NavigationFlow';
import { CheckCircle, Zap, ArrowLeft, List, Plus } from 'lucide-react';
import { getToken } from '../../../lib/api';
import { env } from '@/config/env';
import { toast } from 'sonner';
import { STATUS } from '@synteraiq/design-system/components/StatusBadge/StatusBadge';
import { useFetchApprovals } from '@/shared/fetch/useFetchApprovals';
import { useRouter } from 'next/navigation';
import { useAIPopup } from '@synteraiq/design-system';

export default function AssistantFlow({ onClickNewProposal }: { onClickNewProposal?: () => void }) {
  const [currentView, setCurrentView] = useState<'main' | 'quickActions'>('main');
  
  const { appendMessage, sendMessage } = useAIPopup();

  const router = useRouter();

  const initialOptions = [
   
    {
      title: 'New Proposal',
      description: 'Create a new CapEx proposal',
      icon: <Plus />,
      gradient: 'bg-gradient-to-br from-blue-500 to-blue-600',
      onClick: () => {
        onClickNewProposal?.();
      }
    },
    {
      title: 'Quick Actions',
      description: 'Access frequently used actions and shortcuts',
      icon: <Zap />,
      gradient: 'bg-gradient-to-br from-blue-500 to-blue-600',
      onClick: () => setCurrentView('quickActions')
    }
  ];

  if (currentView === 'quickActions') {
    return (
      <div className="space-y-3">
        <FlowHeader 
          title='Quick Actions' 
          description='Choose an option to get started'
          leftAction={
            <button
              onClick={() => setCurrentView('main')}
              className="p-1 hover:bg-gray-100 rounded-full transition-colors"
            >
              <ArrowLeft className="w-4 h-4 text-gray-600" />
            </button>
          }
        />
        <Flow options={navigationFlowOptions} />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <FlowHeader title='CapEx Assistant' description='How can I help you today?' />
      <Flow options={initialOptions} />
    </div>
  );
}