'use client';

import React, { useState, useEffect } from 'react';
import { Bot, Brain, Sparkles, Search, FileSearch, TrendingUp, Calculator, Database } from 'lucide-react';
import { cn } from '../../../utils';

interface ChatLoadingAnimationProps {
  context?: 'proposal' | 'approval' | 'aop' | 'project' | 'upload' | 'general';
}

export function ChatLoadingAnimation({ context = 'general' }: ChatLoadingAnimationProps) {
  const [messageIndex, setMessageIndex] = useState(0);
  const [iconIndex, setIconIndex] = useState(0);

  // Context-specific loading messages
  const loadingMessages = {
    proposal: [
      'Analyzing proposal requirements',
      'Reviewing approval workflows',
      'Checking budget allocations',
      'Synthesizing insights',
      'Preparing recommendations'
    ],
    approval: [
      'Reviewing approval criteria',
      'Checking authorization levels',
      'Analyzing workflow status',
      'Synthesizing approval data',
      'Preparing response'
    ],
    aop: [
      'Processing budget data',
      'Analyzing fiscal allocations',
      'Reviewing departmental budgets',
      'Synthesizing AOP insights',
      'Calculating projections'
    ],
    project: [
      'Analyzing project metrics',
      'Reviewing timelines',
      'Checking resource allocation',
      'Synthesizing project data',
      'Preparing analysis'
    ],
    upload: [
      'Analyzing upload history',
      'Processing upload insights',
      'Reviewing file statistics',
      'Calculating success metrics',
      'Preparing upload summary'
    ],
    general: [
      'Synthesizing information',
      'Analyzing your request',
      'Processing data',
      'Thinking',
      'Preparing response'
    ]
  };

  // Rotating icons for visual interest
  const icons = [
    <Brain className="w-4 h-4" />,
    <Sparkles className="w-4 h-4" />,
    <Search className="w-4 h-4" />,
    <FileSearch className="w-4 h-4" />,
    <TrendingUp className="w-4 h-4" />,
    <Calculator className="w-4 h-4" />,
    <Database className="w-4 h-4" />
  ];

  const messages = loadingMessages[context];

  useEffect(() => {
    const messageInterval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % messages.length);
    }, 2000);

    const iconInterval = setInterval(() => {
      setIconIndex((prev) => (prev + 1) % icons.length);
    }, 1500);

    return () => {
      clearInterval(messageInterval);
      clearInterval(iconInterval);
    };
  }, [messages.length, icons.length]);

  return (
    <div className="flex gap-3 justify-start">
      <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-br from-blue-100 to-blue-50 rounded-full flex items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
        <div className="text-blue-600 animate-pulse">
          {icons[iconIndex]}
        </div>
      </div>
      
      <div className="flex flex-col gap-2">
        {/* SynteraIQ Branding */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-blue-600">SynteraIQ</span>
          <div className="flex items-center gap-1">
            <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse" />
            <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }} />
            <div className="w-1.5 h-1.5 bg-blue-300 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }} />
          </div>
        </div>
        
        {/* Loading Message */}
        <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg px-3 py-2 min-w-[200px]">
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-700 font-medium animate-fade-in">
              {messages[messageIndex]}
            </span>
            <div className="flex space-x-0.5">
              <div className="w-1 h-1 bg-blue-500 rounded-full animate-bounce" />
              <div className="w-1 h-1 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
              <div className="w-1 h-1 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
            </div>
          </div>
        </div>

        {/* Intelligence Indicator */}
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 border border-blue-400 rounded-full animate-spin-slow" />
            <span>Intelligence Processing</span>
          </div>
        </div>
      </div>
    </div>
  );
}