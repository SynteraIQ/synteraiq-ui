'use client';

import { Flow, FlowHeader } from '@synteraiq/design-system';
import React, { useState } from 'react';
import { navigationFlowOptions } from '../../shared/flows/NavigationFlow';
import { CheckCircle, Zap, ArrowLeft, List } from 'lucide-react';

export default function AssistantFlow() {
  const [currentView, setCurrentView] = useState<'main' | 'quickActions'>('main');

  const initialOptions = [
    {
      title: 'Review proposals waiting for your review',
      description: '3 pending proposals waiting for your review',
      icon: <CheckCircle />,
      gradient: 'bg-gradient-to-br from-green-500 to-green-600',
      onClick: () => {
        // Handle review proposals action
        console.log('Navigate to review proposals');
      }
    },
    {
      title: 'List',
      description: 'See all approvals',
      icon: <List />,
      gradient: 'bg-gradient-to-br from-gray-500 to-gray-600',
      href: '/approvals/list'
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
      <FlowHeader title='Approvals Assistant' description='How can I help you today?' />
      <Flow options={initialOptions} />
    </div>
  );
}