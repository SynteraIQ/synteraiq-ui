'use client';

import React, { useState, useEffect } from 'react';
import { cn } from '../../../utils';

interface ChatLoadingAnimationSimpleProps {
  context?: 'proposal' | 'approval' | 'aop' | 'project' | 'upload' | 'general' | 'sow';
  className?: string;
}

export function ChatLoadingAnimationSimple({ 
  context = 'general',
  className 
}: ChatLoadingAnimationSimpleProps) {
  const [messageIndex, setMessageIndex] = useState(0);
  const [dots, setDots] = useState('');

  // Context-specific loading messages
  const loadingMessages = {
    proposal: [
      'Analyzing proposal requirements',
      'Reviewing approval workflows',
      'Checking budget allocations',
      'Synthesizing insights',
    ],
    approval: [
      'Reviewing approval criteria',
      'Checking authorization levels',
      'Analyzing workflow status',
      'Synthesizing approval data',
    ],
    aop: [
      'Processing budget data',
      'Analyzing fiscal allocations',
      'Reviewing departmental budgets',
      'Synthesizing AOP insights',
    ],
    project: [
      'Analyzing project metrics',
      'Reviewing timelines',
      'Checking resource allocation',
      'Synthesizing project data',
    ],
    upload: [
      'Analyzing upload history',
      'Processing upload insights',
      'Calculating success metrics',
      'Preparing upload summary',
    ],
    sow: [
      'Gathering project information',
      'Applying organization templates',
      'Generating document structure',
      'Finalizing Statement of Work',
    ],
    general: [
      'Thinking',
      'Analyzing',
      'Processing',
      'Synthesizing',
    ]
  };

  const messages = loadingMessages[context];

  useEffect(() => {
    const messageInterval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % messages.length);
    }, 2500);

    return () => clearInterval(messageInterval);
  }, [messages.length]);

  useEffect(() => {
    const dotsInterval = setInterval(() => {
      setDots((prev) => {
        if (prev.length >= 3) return '';
        return prev + '.';
      });
    }, 500);

    return () => clearInterval(dotsInterval);
  }, []);

  return (
    <div className={cn(
      "flex items-center gap-2 text-sm text-muted-foreground animate-fade-in",
      className
    )}>
      <span className="text-muted-foreground">
        {messages[messageIndex]}
      </span>
      <span className="w-4 text-muted-foreground">{dots}</span>
    </div>
  );
}