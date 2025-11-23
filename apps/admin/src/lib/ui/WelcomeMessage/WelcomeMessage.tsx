'use client';

import React from 'react';
import { useAuth } from '@/src/features/platform/auth/providers/AuthContext';
import { usePathname } from 'next/navigation';

interface WelcomeMessageProps {
  className?: string;
  showRole?: boolean;
  customMessage?: string;
}

export function WelcomeMessage({ className = '', showRole = false, customMessage }: WelcomeMessageProps) {
  const { user } = useAuth();
  const pathname = usePathname();
  
  // Get display name
  const displayName = user?.first_name || 
                     user?.email?.split('@')[0] || 
                     'User';
  
  // Get user role
  const userRole = user?.roles?.[0] || 'operator';
  
  // Get context-aware message based on current page
  const getContextMessage = () => {
    if (customMessage) return customMessage;
    
    if (pathname?.includes('/finance/capex')) {
      return 'Ready to manage your capital expenditures';
    }
    if (pathname?.includes('/proposals')) {
      return 'Create and track proposals with ease';
    }
    if (pathname?.includes('/approvals')) {
      return 'Review and approve requests efficiently';
    }
    if (pathname?.includes('/projects')) {
      return 'Monitor your projects in real-time';
    }
    if (pathname?.includes('/knowledge')) {
      return 'Access your enterprise knowledge base';
    }
    if (pathname?.includes('/analytics')) {
      return 'Explore insights and analytics';
    }
    if (pathname?.includes('/workflow')) {
      return 'Automate and optimize your workflows';
    }
    if (pathname?.includes('/synteraiq')) {
      return 'Ready to accelerate your workflow with AI-powered intelligence';
    }
    
    // Default message
    return 'Your AI-powered assistant is ready to help';
  };
  
  // Get time-based greeting
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };
  
  return (
    <div className={`bg-gradient-to-r from-primary/10 via-primary/5 to-transparent rounded-lg p-3 ${className}`}>
      <div className="flex items-center gap-2">
        <span className="text-lg">👋</span>
        <div className="flex-1">
          <h2 className="text-sm font-semibold text-foreground">
            {getGreeting()}, {displayName}!
            {showRole && (
              <span className="text-xs font-normal text-muted-foreground ml-2">
                ({userRole})
              </span>
            )}
          </h2>
          <p className="text-xs text-muted-foreground">{getContextMessage()}</p>
        </div>
      </div>
    </div>
  );
}

// Compact version for smaller spaces
export function WelcomeMessageCompact({ className = '' }: { className?: string }) {
  const { user } = useAuth();
  
  const displayName = user?.first_name || 
                     user?.email?.split('@')[0] || 
                     'User';
  
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <span className="text-sm">👋</span>
      <span className="text-sm text-muted-foreground">
        Welcome back, <span className="font-medium text-foreground">{displayName}</span>
      </span>
    </div>
  );
}