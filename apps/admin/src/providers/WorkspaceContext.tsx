'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useAuth } from './AuthContext';

export interface WorkspaceInfo {
  id: string;
  name: string;
  slug: string;
  description?: string;
  enabled_modules: string[];
  is_default: boolean;
  member_count?: number;
  joined_at?: string;
  settings?: {
    enabled_modules?: string[];
    default_currency?: string;
    timezone?: string;
  };
}

interface WorkspaceContextType {
  // Current workspace
  currentWorkspace: WorkspaceInfo | null;
  // All available workspaces
  availableWorkspaces: WorkspaceInfo[];
  // Switch to a different workspace
  switchWorkspace: (workspaceId: string) => void;
  // Check if a module is enabled in current workspace
  isModuleEnabled: (moduleId: string) => boolean;
  // Get enabled modules for current workspace
  getEnabledModules: () => string[];
  // Loading state
  isLoadingWorkspace: boolean;
}

const WorkspaceContext = createContext<WorkspaceContextType | undefined>(undefined);

export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (context === undefined) {
    throw new Error('useWorkspace must be used within a WorkspaceProvider');
  }
  return context;
}

const WORKSPACE_STORAGE_KEY = 'selected_workspace';

interface WorkspaceProviderProps {
  children: ReactNode;
}

export function WorkspaceProvider({ children }: WorkspaceProviderProps) {
  const { user, iqModules } = useAuth();
  const [currentWorkspace, setCurrentWorkspace] = useState<WorkspaceInfo | null>(null);
  const [availableWorkspaces, setAvailableWorkspaces] = useState<WorkspaceInfo[]>([]);
  const [isLoadingWorkspace, setIsLoadingWorkspace] = useState(true);

  // Extract available workspaces from iqModules or auth data
  useEffect(() => {
    if (iqModules?.available_workspaces) {
      const workspaces = iqModules.available_workspaces.map(ws => ({
        id: ws.id,
        name: ws.name,
        slug: ws.slug,
        description: ws.description,
        enabled_modules: ws.enabled_modules || ws.settings?.enabled_modules || [],
        is_default: ws.is_default || false,
        member_count: ws.member_count,
        joined_at: ws.joined_at,
        settings: ws.settings
      }));
      setAvailableWorkspaces(workspaces);

      // Select initial workspace
      selectInitialWorkspace(workspaces);
    } else if (iqModules?.workspace_context) {
      // Fallback to single workspace from context
      const ws = iqModules.workspace_context;
      if (ws.workspace_id && ws.workspace_name) {
        const singleWorkspace: WorkspaceInfo = {
          id: ws.workspace_id,
          name: ws.workspace_name,
          slug: ws.workspace_slug || ws.workspace_name.toLowerCase().replace(/\s+/g, '-'),
          enabled_modules: [],
          is_default: true
        };
        setAvailableWorkspaces([singleWorkspace]);
        setCurrentWorkspace(singleWorkspace);
      }
    }
    setIsLoadingWorkspace(false);
  }, [iqModules]);

  // Select initial workspace based on: saved preference > default > first available
  const selectInitialWorkspace = (workspaces: WorkspaceInfo[]) => {
    if (workspaces.length === 0) {
      setCurrentWorkspace(null);
      return;
    }

    // Check for saved workspace in localStorage
    const savedWorkspaceId = localStorage.getItem(WORKSPACE_STORAGE_KEY);
    if (savedWorkspaceId) {
      const savedWorkspace = workspaces.find(ws => ws.id === savedWorkspaceId);
      if (savedWorkspace) {
        setCurrentWorkspace(savedWorkspace);
        return;
      }
    }

    // Check for default workspace
    const defaultWorkspace = workspaces.find(ws => ws.is_default);
    if (defaultWorkspace) {
      setCurrentWorkspace(defaultWorkspace);
      localStorage.setItem(WORKSPACE_STORAGE_KEY, defaultWorkspace.id);
      return;
    }

    // Use first available workspace
    setCurrentWorkspace(workspaces[0]);
    localStorage.setItem(WORKSPACE_STORAGE_KEY, workspaces[0].id);
  };

  // Switch to a different workspace
  const switchWorkspace = (workspaceId: string) => {
    const workspace = availableWorkspaces.find(ws => ws.id === workspaceId);
    if (workspace) {
      setCurrentWorkspace(workspace);
      localStorage.setItem(WORKSPACE_STORAGE_KEY, workspaceId);

      // Optionally trigger a page reload or state refresh
      // window.location.reload();
    }
  };

  // Check if a module is enabled in the current workspace
  const isModuleEnabled = (moduleId: string): boolean => {
    if (!currentWorkspace) return false;

    // Check both direct enabled_modules and settings.enabled_modules
    const enabledModules = currentWorkspace.enabled_modules ||
                           currentWorkspace.settings?.enabled_modules ||
                           [];

    return enabledModules.includes(moduleId);
  };

  // Get all enabled modules for current workspace
  const getEnabledModules = (): string[] => {
    if (!currentWorkspace) return [];

    return currentWorkspace.enabled_modules ||
           currentWorkspace.settings?.enabled_modules ||
           [];
  };

  const value = {
    currentWorkspace,
    availableWorkspaces,
    switchWorkspace,
    isModuleEnabled,
    getEnabledModules,
    isLoadingWorkspace
  };

  return (
    <WorkspaceContext.Provider value={value}>
      {children}
    </WorkspaceContext.Provider>
  );
}