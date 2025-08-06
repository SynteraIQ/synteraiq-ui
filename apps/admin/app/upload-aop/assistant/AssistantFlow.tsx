'use client';

import { Flow, FlowHeader, useAIPopup } from '@synteraiq/design-system';
import { ArrowLeft, Plus, Zap } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { navigationFlowOptions } from '../../../shared/flows/NavigationFlow';

export default function AssistantFlow({ onDownloadAOPTemplate }: { onDownloadAOPTemplate?: () => void }) {
  const [currentView, setCurrentView] = useState<'main' | 'quickActions'>('main');
  

  const router = useRouter();

  const initialOptions = [
   
    {
      title: 'AOP Template',
      description: 'Download an AOP template',
      icon: <Plus />,
      gradient: 'bg-gradient-to-br from-purple-500 to-purple-600',
      onClick: () => {
        onDownloadAOPTemplate?.();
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
      <FlowHeader title='AOP Assistant' description='How can I help you today?' />
      <Flow options={initialOptions} />
    </div>
  );
}