'use client';

import { IQPanelView, Card, Badge, PlaybookIcon, getPlaybookIconElement } from '@synteraiq/design-system';
import { useRouter } from 'next/navigation';
import { HeaderWithContext } from '@/src/ui/HeaderWithContext/HeaderWithContext';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';
import { useWorkspaceTerminology } from '@/src/hooks/useWorkspaceTerminology';
import { Grid3x3 } from 'lucide-react';
import { useWorkspacePlaybooks } from '@/src/hooks/usePlaybooks';
import { useFetchWorkspaces } from '@/src/features/compliance/api/use-fetch-workspaces';
import { useMemo } from 'react';
import type { Playbook } from '@/src/types/playbook';

type WorkspaceLandingViewProps = {
  accountSlug: string;
  workspaceSlug: string;
};

export default function WorkspaceLandingView({ accountSlug, workspaceSlug }: WorkspaceLandingViewProps) {
  const router = useRouter();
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

  // Load enabled playbooks (Phase 2: workspace-specific)
  const { playbooks, loading: playbooksLoading } = useWorkspacePlaybooks(currentWorkspace?.id);

  const handlePlaybookClick = (playbook: Playbook) => {
    const route = playbook.route_base || playbook.slug;
    router.push(`/${accountSlug}/account/workspaces/${workspaceSlug}/${route}`);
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
        {/* Enabled Playbooks Section */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold text-foreground">Enabled Playbooks</h2>
              <p className="text-sm text-muted-foreground mt-1">
                AI-powered playbooks enabled for this {workspaceSingularLower}
              </p>
            </div>
            {!playbooksLoading && (
              <Badge variant="outline" className="text-xs">
                {playbooks.length} Enabled
              </Badge>
            )}
          </div>

          {playbooksLoading ? (
            <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="p-4 animate-pulse">
                  <div className="h-4 bg-muted rounded w-3/4 mb-2" />
                  <div className="h-3 bg-muted rounded w-full" />
                </Card>
              ))}
            </div>
          ) : playbooks.length > 0 ? (
            <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
              {playbooks.map((playbook) => (
                <Card
                  key={playbook.id}
                  className="p-4 hover:border-primary cursor-pointer transition-colors"
                  onClick={() => handlePlaybookClick(playbook)}
                >
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 text-primary">
                      <PlaybookIcon name={playbook.icon} className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-medium text-foreground mb-1">
                        {playbook.name}
                      </h3>
                      <p className="text-xs text-muted-foreground line-clamp-2">
                        {playbook.description}
                      </p>
                      {playbook.domain && (
                        <Badge variant="secondary" className="text-xs mt-2">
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
                No playbooks enabled yet. Go to {workspacePlural} and click 'Edit' to enable playbooks for this {workspaceSingularLower}.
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
