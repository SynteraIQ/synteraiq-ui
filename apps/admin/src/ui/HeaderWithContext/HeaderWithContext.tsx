'use client';

import React from 'react';
import { HeaderV2, NavigationStyle, BreadcrumbItem } from '@synteraiq/design-system';
import { WorkspaceContextBar } from '@/src/features/workspace/ui/WorkspaceContextBar';
import { useWorkspaceContext } from '@/src/features/workspace/hooks/useWorkspaceContext';
import { useWorkspaceTerminology } from '@/src/hooks/useWorkspaceTerminology';

interface HeaderWithContextProps {
  // All HeaderV2 props
  navigationStyle?: NavigationStyle;
  onBack?: () => void;
  onHome?: () => void;
  breadcrumbs?: BreadcrumbItem[];
  onBreadcrumbNavigate?: (path: string) => void;
  title?: string;
  subtitle?: string;
  description?: string;
  icon?: React.ReactNode;
  leftElements?: React.ReactNode;
  rightElements?: React.ReactNode;
  className?: string;
  compact?: boolean;

  // Context bar control
  showWorkspaceContext?: boolean;
}

export function HeaderWithContext({
  showWorkspaceContext = true,
  ...headerProps
}: HeaderWithContextProps) {
  const {
    currentWorkspace,
    currentDepartment,
    availableWorkspaces,
    availableDepartments,
    hasMultipleWorkspaces,
    hasMultipleDepartments,
    switchWorkspace,
    switchDepartment,
  } = useWorkspaceContext();
  
  const { workspacePlural } = useWorkspaceTerminology();

  // Sanitize breadcrumbs to remove any global root like "Syntera IQ" and apply dynamic terminology
  const sanitizedBreadcrumbs = (headerProps.breadcrumbs || [])
    .filter((b: any) => {
      const label: string = (b && (b.label || b.title)) || '';
      const href: string = (b && (b.href || b.path)) || '';
      const isSynteraLabel = typeof label === 'string' && label.toLowerCase().includes('synteraiq');
      const isSynteraPath = typeof href === 'string' && href.includes('/synteraiq');
      return !isSynteraLabel && !isSynteraPath;
    })
    .map((b: any) => {
      const label: string = (b && (b.label || b.title)) || '';
      // Replace "Workspaces" with dynamic term (Business Units or Workspaces)
      if (label.toLowerCase() === 'workspaces') {
        return { ...b, label: workspacePlural };
      }
      return b;
    });

  return (
    <div className="flex flex-col">
      {/* Main Header */}
      <HeaderV2 {...headerProps} breadcrumbs={sanitizedBreadcrumbs} />

      {/* Workspace Context Bar */}
      {showWorkspaceContext && (
        <WorkspaceContextBar
          currentWorkspace={currentWorkspace}
          currentDepartment={currentDepartment}
          availableWorkspaces={availableWorkspaces}
          availableDepartments={availableDepartments}
          onWorkspaceChange={switchWorkspace}
          onDepartmentChange={switchDepartment}
        />
      )}
    </div>
  );
}