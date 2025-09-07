'use client';

import {
  Button,
  Card,
  Badge,
  IQPanelView,
  HeaderV2
} from '@synteraiq/design-system';
import {
  Building2,
  Plus,
  Settings,
  Globe,
  Users,
  Folder,
  AlertCircle
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useSlug } from '@/src/providers/SlugContext';
import { useHasWorkspaces } from '@/src/features/workspace/hooks/useWorkspaces';
import { EmptyWorkspaceState } from '@/src/features/workspace/ui/EmptyWorkspaceState/EmptyWorkspaceState';

interface WorkspaceIQViewProps {
  userName: string;
  accountSlug: string;
}

export const WorkspaceIQView = ({ userName, accountSlug }: WorkspaceIQViewProps) => {
  const router = useRouter();
  const slugContext = useSlug();
  const { hasWorkspaces, workspaceCount, isLoading } = useHasWorkspaces();

  // Helper to build paths with slug
  const buildPath = (path: string) => {
    if (slugContext) {
      return slugContext.getPath(path);
    }
    return path;
  };

  const quickActions = [
    { 
      id: 'create-workspace', 
      label: 'Create Workspace',
      onClick: () => router.push(buildPath('/account/workspace?action=create'))
    },
    { 
      id: 'workspace-settings', 
      label: 'Settings',
      onClick: () => router.push(buildPath('/account/workspace/settings'))
    },
    { 
      id: 'back-account', 
      label: 'Back to AccountIQ',
      onClick: () => router.push(buildPath('/account'))
    }
  ];

  // Show loading state
  if (isLoading) {
    return (
      <IQPanelView
        inputPlaceholder="Ask about workspace management..."
        quickActions={quickActions}
        showQuickActions={true}
      >
        <div className="px-4 py-1 space-y-2 max-w-7xl mx-auto">
          <div className="text-center">
            <HeaderV2 
              title="WorkspaceIQ"
              subtitle="Loading workspaces..."
              compact={true}
            />
          </div>
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </div>
      </IQPanelView>
    );
  }

  // Show empty state if no workspaces
  if (!hasWorkspaces) {
    return (
      <IQPanelView
        inputPlaceholder="Ask about workspace creation and management..."
        quickActions={quickActions}
        showQuickActions={true}
      >
        <div className="px-4 py-1 space-y-2 max-w-7xl mx-auto">
          <div className="text-center mb-2">
            <HeaderV2 
              title="WorkspaceIQ"
              subtitle={`No workspaces found for ${accountSlug}`}
              compact={true}
            />
          </div>
          <EmptyWorkspaceState />
        </div>
      </IQPanelView>
    );
  }

  const workspaceFeatures = [
    {
      id: 'create',
      title: 'Create Workspace',
      description: 'Set up new workspaces for different projects or teams.',
      icon: <Plus className="h-4 w-4" />,
      action: () => router.push(buildPath('/account/workspace?action=create')),
      status: 'Available',
      statusColor: 'bg-green-100 text-green-800'
    },
    {
      id: 'manage',
      title: 'Manage Workspaces', 
      description: 'View, edit, and configure existing workspaces.',
      icon: <Folder className="h-4 w-4" />,
      action: () => router.push(buildPath('/account/workspace/list')),
      status: 'Available',
      statusColor: 'bg-green-100 text-green-800'
    },
    {
      id: 'domains',
      title: 'Domain Configuration',
      description: 'Configure domains and environment settings.',
      icon: <Globe className="h-4 w-4" />,
      action: () => router.push(buildPath('/account/workspace/domains')),
      status: 'Available',
      statusColor: 'bg-green-100 text-green-800'
    },
    {
      id: 'permissions',
      title: 'Workspace Permissions',
      description: 'Control who can access and modify workspaces.',
      icon: <Users className="h-4 w-4" />,
      action: () => router.push(buildPath('/account/workspace/permissions')),
      status: 'Available',
      statusColor: 'bg-green-100 text-green-800'
    },
    {
      id: 'settings',
      title: 'Workspace Settings',
      description: 'General workspace configuration and preferences.',
      icon: <Settings className="h-4 w-4" />,
      action: () => router.push(buildPath('/account/workspace/settings')),
      status: 'Available',
      statusColor: 'bg-green-100 text-green-800'
    },
    {
      id: 'analytics',
      title: 'Workspace Analytics',
      description: 'Usage metrics and performance insights.',
      icon: <AlertCircle className="h-4 w-4" />,
      action: () => router.push(buildPath('/account/workspace/analytics')),
      status: 'Coming Soon',
      statusColor: 'bg-yellow-100 text-yellow-800'
    }
  ];

  return (
    <IQPanelView
      inputPlaceholder="Ask about workspace management, domains, or permissions..."
      quickActions={quickActions}
      showQuickActions={true}
    >
      <div className="px-4 py-1 space-y-2 max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-2">
          <HeaderV2 
            title="WorkspaceIQ"
            subtitle={`Manage workspaces for ${accountSlug} • ${workspaceCount} workspace${workspaceCount !== 1 ? 's' : ''}`}
            compact={true}
          />
        </div>

        {/* Workspace Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {workspaceFeatures.map((feature) => (
            <Card 
              key={feature.id}
              className={`p-4 transition-all duration-200 ${
                feature.status === 'Available' 
                  ? 'hover:shadow-md cursor-pointer hover:scale-[1.02] border-border' 
                  : 'opacity-60 cursor-not-allowed border-muted'
              }`}
              onClick={feature.status === 'Available' ? feature.action : undefined}
            >
              {/* Header with Icon and Status */}
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center space-x-1.5">
                  <div className="p-1.5 rounded-md bg-primary/10 text-primary">
                    {feature.icon}
                  </div>
                  <h3 className="text-sm font-semibold text-foreground">
                    {feature.title}
                  </h3>
                </div>
                <Badge 
                  variant="outline" 
                  className={`text-xs px-2 py-0.5 ${feature.statusColor} border-0`}
                >
                  {feature.status}
                </Badge>
              </div>

              {/* Description */}
              <p className="text-xs text-muted-foreground leading-relaxed">
                {feature.description}
              </p>

              {/* Action Button */}
              {feature.status === 'Available' && (
                <div className="mt-3">
                  <Button 
                    variant="ghost" 
                    size="sm"
                    className="h-7 px-3 text-xs w-full justify-start hover:bg-primary/5"
                  >
                    <Building2 className="w-3 h-3 mr-1.5" />
                    {feature.id === 'create' ? 'Create New' : 'Manage'}
                  </Button>
                </div>
              )}
            </Card>
          ))}
        </div>

        {/* Workspace Stats */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Card className="p-3 text-center">
            <div className="text-sm font-semibold text-foreground">Active Workspaces</div>
            <div className="text-xs text-muted-foreground mt-0.5">{workspaceCount}</div>
          </Card>
          <Card className="p-3 text-center">
            <div className="text-sm font-semibold text-foreground">Account</div>
            <div className="text-xs text-muted-foreground mt-0.5">{accountSlug}</div>
          </Card>
          <Card className="p-3 text-center">
            <div className="text-sm font-semibold text-foreground">Manager</div>
            <div className="text-xs text-muted-foreground mt-0.5">{userName}</div>
          </Card>
        </div>
      </div>
    </IQPanelView>
  );
};