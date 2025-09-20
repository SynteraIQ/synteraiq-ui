'use client';

import React from 'react';
import { Button, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@synteraiq/design-system';
import { Building2, ChevronDown, Users } from 'lucide-react';

interface WorkspaceContextBarProps {
  currentWorkspace?: {
    id: string;
    name: string;
  };
  currentDepartment?: {
    id: string;
    name: string;
  };
  availableWorkspaces?: Array<{
    id: string;
    name: string;
  }>;
  availableDepartments?: Array<{
    id: string;
    name: string;
  }>;
  onWorkspaceChange?: (workspaceId: string) => void;
  onDepartmentChange?: (departmentId: string) => void;
}

export function WorkspaceContextBar({
  currentWorkspace,
  currentDepartment,
  availableWorkspaces = [],
  availableDepartments = [],
  onWorkspaceChange,
  onDepartmentChange
}: WorkspaceContextBarProps) {
  // Don't render if no current context
  if (!currentWorkspace && !currentDepartment) {
    return null;
  }

  const hasMultipleWorkspaces = availableWorkspaces.length > 1;
  const hasMultipleDepartments = availableDepartments.length > 1;

  // Don't render if user only has access to one workspace and one department
  if (!hasMultipleWorkspaces && !hasMultipleDepartments) {
    return (
      <div className="flex items-center gap-3 px-4 py-2 text-xs bg-gradient-to-r from-slate-50/80 to-gray-50/80 dark:from-slate-900/40 dark:to-gray-900/40 border-b border-slate-200/60 dark:border-slate-700/60">
        {currentWorkspace && (
          <div className="flex items-center gap-1.5 text-blue-700 dark:text-blue-300">
            <Building2 className="h-3.5 w-3.5" />
            <span className="font-medium">{currentWorkspace.name}</span>
          </div>
        )}
        {currentWorkspace && currentDepartment && (
          <span className="text-slate-400 dark:text-slate-500">•</span>
        )}
        {currentDepartment && (
          <div className="flex items-center gap-1.5 text-amber-700 dark:text-amber-300">
            <Users className="h-3.5 w-3.5" />
            <span className="font-medium">{currentDepartment.name}</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 px-4 py-2 text-xs bg-gradient-to-r from-slate-50/80 to-gray-50/80 dark:from-slate-900/40 dark:to-gray-900/40 border-b border-slate-200/60 dark:border-slate-700/60">
      {/* Workspace Switcher */}
      {currentWorkspace && (
        <div className="flex items-center gap-1.5">
          <Building2 className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
          {hasMultipleWorkspaces ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-auto p-0 text-xs font-medium text-blue-700 dark:text-blue-300 hover:bg-blue-100/50 dark:hover:bg-blue-900/30 hover:text-blue-800 dark:hover:text-blue-200 rounded-sm px-1"
                >
                  {currentWorkspace.name}
                  <ChevronDown className="h-3 w-3 ml-1" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-48">
                {availableWorkspaces.map((workspace) => (
                  <DropdownMenuItem
                    key={workspace.id}
                    onClick={() => onWorkspaceChange?.(workspace.id)}
                    className={`cursor-pointer ${
                      workspace.id === currentWorkspace.id ? 'bg-accent' : ''
                    }`}
                  >
                    <Building2 className="h-3.5 w-3.5 mr-2" />
                    {workspace.name}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <span className="font-medium text-blue-700 dark:text-blue-300">{currentWorkspace.name}</span>
          )}
        </div>
      )}

      {/* Separator */}
      {currentWorkspace && currentDepartment && (
        <span className="text-slate-400 dark:text-slate-500">•</span>
      )}

      {/* Department Switcher */}
      {currentDepartment && (
        <div className="flex items-center gap-1.5">
          <Users className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
          {hasMultipleDepartments ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-auto p-0 text-xs font-medium text-amber-700 dark:text-amber-300 hover:bg-amber-100/60 dark:hover:bg-amber-900/40 hover:text-amber-800 dark:hover:text-amber-200 rounded-sm px-1.5"
                >
                  {currentDepartment.name}
                  <ChevronDown className="h-3 w-3 ml-1" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-48">
                {availableDepartments.map((department) => (
                  <DropdownMenuItem
                    key={department.id}
                    onClick={() => onDepartmentChange?.(department.id)}
                    className={`cursor-pointer ${
                      department.id === currentDepartment.id ? 'bg-accent' : ''
                    }`}
                  >
                    <Users className="h-3.5 w-3.5 mr-2" />
                    {department.name}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <span className="font-medium text-amber-700 dark:text-amber-300">{currentDepartment.name}</span>
          )}
        </div>
      )}
    </div>
  );
}