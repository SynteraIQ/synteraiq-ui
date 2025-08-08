'use client';

import { Flow, FlowHeader, useAIPopup } from '@synteraiq/design-system';
import { ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { capexNavigation, aopNavigation } from '../../../shared/flows/NavigationFlow';

export default function AssistantFlow({ onClickNewProposal }: { onClickNewProposal?: () => void }) {
  const [currentView, setCurrentView] = useState<'main' | 'quickActions'>('main');

  const { appendMessage, sendMessage } = useAIPopup();

  const router = useRouter();

  const initialOptions = [

    aopNavigation,
    capexNavigation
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
        <Flow options={initialOptions} />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <FlowHeader title='Projects Assistant' description='How can I help you today?' />
      <Flow options={initialOptions} />
    </div>
  );
}