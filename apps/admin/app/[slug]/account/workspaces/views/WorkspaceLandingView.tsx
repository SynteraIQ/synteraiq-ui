'use client';

import { IQPanelView, Card, Badge, PlaybookIcon, getPlaybookIconElement, Button } from '@synteraiq/design-system';
import { useRouter } from 'next/navigation';
import { HeaderWithContext } from '@/src/ui/HeaderWithContext/HeaderWithContext';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';
import { useWorkspaceTerminology } from '@/src/hooks/useWorkspaceTerminology';
import { Grid3x3, Lock } from 'lucide-react';
import { useWorkspacePlaybooks, useAccountPlaybooks } from '@/src/hooks/usePlaybooks';
import { useFetchWorkspaces } from '@/src/features/compliance/api/use-fetch-workspaces';
import { useMemo } from 'react';
import type { Playbook } from '@/src/types/playbook';
import { useAuth } from '@/src/providers/AuthContext';

type WorkspaceLandingViewProps = {
  accountSlug: string;
  workspaceSlug: string;
};

export default function WorkspaceLandingView({ accountSlug, workspaceSlug }: WorkspaceLandingViewProps) {
  const router = useRouter();
  const { user } = useAuth();
  const { smartGoBack, breadcrumbs, navigateToBreadcrumb } = useSmartNavigation();
  const { workspaceSingular, workspaceSingularLower, workspacePlural } = useWorkspaceTerminology();
  
  // Fetch workspace to get ID
  const { data: workspacesData } = useFetchWorkspaces({
    search: workspaceSlug,
    page: 1,
    page_size: 1
  });

  const currentWorkspace = useMemo(() => {
    if (!workspaceSlug || !workspacesData?.data) return undefined;
    return workspacesData.data.find((w: any) => w.slug === workspaceSlug);
  }, [workspaceSlug, workspacesData]);

  // Load ALL licensed playbooks (for discovery)
  const { playbooks: allLicensedPlaybooks, loading: allPlaybooksLoading } = useAccountPlaybooks(user?.account_id);
  
  // Load enabled playbooks (to check status)
  const { playbooks: enabledPlaybooks, loading: enabledLoading } = useWorkspacePlaybooks(currentWorkspace?.id);
  
  // Separate playbooks into enabled and available
  const enabledPlaybookIds = useMemo(() => 
    new Set(enabledPlaybooks.map(pb => pb.id)), 
    [enabledPlaybooks]
  );
  
  const playbooksWithStatus = useMemo(() => 
    allLicensedPlaybooks.map(pb => ({
      ...pb,
      isEnabled: enabledPlaybookIds.has(pb.id)
    })),
    [allLicensedPlaybooks, enabledPlaybookIds]
  );

  const handlePlaybookClick = (playbook: Playbook & { isEnabled?: boolean }) => {
    if (playbook.isEnabled) {
      const route = playbook.route_base || playbook.slug;
      router.push(`/${accountSlug}/account/workspaces/${workspaceSlug}/${route}`);
    }
  };
  
  const handleEnablePlaybook = (playbook: Playbook) => {
    // Navigate to edit workspace to enable playbook
    router.push(`/${accountSlug}/account/workspaces?edit=${workspaceSlug}`);
  };

  const managementModules = [
    {
      id: 'departments',
      title: 'Departments',
      description: 'Organize teams and access',
      icon: getPlaybookIconElement('grid-3x3', 'h-4 w-4'),
      href: `/${accountSlug}/account/workspaces/${workspaceSlug}/departments`,
      available: true
    }
  ];

  const handleModuleClick = (module: typeof managementModules[0]) => {
    if (module.available) {
      router.push(module.href);
    }
  };

  const quickActions = managementModules.map(module => ({
    id: module.id,
    label: module.title,
    onClick: () => module.available && router.push(module.href)
  }));

  return (
    <IQPanelView
      quickActions={quickActions}
      inputPlaceholder={`Ask about this ${workspaceSingularLower}, playbooks, users, or configuration...`}
      showChat={true}
    >
      <HeaderWithContext
        navigationStyle="breadcrumb"
        breadcrumbs={breadcrumbs}
        onBreadcrumbNavigate={navigateToBreadcrumb}
        showWorkspaceContext={false}
        compact
      />
      
      <div className="px-6 py-6 space-y-8">
        {/* Available Playbooks Section */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold text-foreground">Playbooks</h2>
              <p className="text-sm text-muted-foreground mt-1">
                AI-powered playbooks for this {workspaceSingularLower}
              </p>
            </div>
            {!allPlaybooksLoading && !enabledLoading && (
              <Badge variant="outline" className="text-xs">
                {enabledPlaybooks.length} of {allLicensedPlaybooks.length} Enabled
              </Badge>
            )}
          </div>

          {allPlaybooksLoading || enabledLoading ? (
            <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="p-4 animate-pulse">
                  <div className="h-4 bg-muted rounded w-3/4 mb-2" />
                  <div className="h-3 bg-muted rounded w-full" />
                </Card>
              ))}
            </div>
          ) : playbooksWithStatus.length > 0 ? (
            <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
              {playbooksWithStatus.map((playbook) => (
                <Card
                  key={playbook.id}
                  className={`p-4 transition-colors ${
                    playbook.isEnabled
                      ? 'hover:border-primary cursor-pointer'
                      : 'opacity-60 border-dashed'
                  }`}
                  onClick={() => handlePlaybookClick(playbook)}
                >
                  <div className="flex items-start gap-3">
                    <div className={`flex-shrink-0 ${playbook.isEnabled ? 'text-primary' : 'text-muted-foreground'}`}>
                      {playbook.isEnabled ? (
                        <PlaybookIcon name={playbook.icon} className="h-4 w-4" />
                      ) : (
                        <Lock className="h-4 w-4" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-sm font-medium text-foreground">
                          {playbook.name}
                        </h3>
                        {playbook.isEnabled && (
                          <Badge variant="success" className="text-xs">
                            Enabled
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-2 mb-2">
                        {playbook.description}
                      </p>
                      {!playbook.isEnabled && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-xs h-6"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEnablePlaybook(playbook);
                          }}
                        >
                          Enable
                        </Button>
                      )}
                      {playbook.domain && playbook.isEnabled && (
                        <Badge variant="secondary" className="text-xs">
                          {playbook.domain}
                        </Badge>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="p-6 text-center">
              <p className="text-sm text-muted-foreground">
                No playbooks available. Contact your administrator.
              </p>
            </Card>
          )}
        </div>

        {/* Workspace Management Section */}
        <div>
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-foreground">{workspaceSingular} Management</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Configure departments and teams
            </p>
          </div>

          <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            {managementModules.map((module) => (
              <Card
                key={module.id}
                className={`p-4 ${
                  module.available
                    ? 'hover:border-primary cursor-pointer'
                    : 'opacity-60 cursor-not-allowed'
                } transition-colors`}
                onClick={() => handleModuleClick(module)}
              >
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 text-primary">{module.icon}</div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-medium text-foreground mb-1">{module.title}</h3>
                    <p className="text-xs text-muted-foreground">{module.description}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </IQPanelView>
  );
}
