'use client';

import React from 'react';
import { HeaderV2, NavigationStyle, BreadcrumbItem } from '@synteraiq/design-system';
import { WorkspaceContextBar } from '@/src/features/platform/workspace/ui/WorkspaceContextBar';
import { useWorkspaceContext } from '@/src/features/platform/workspace/hooks/useWorkspaceContext';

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

  return (
    <div className="flex flex-col">
      {/* Main Header */}
      <HeaderV2 {...headerProps} />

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