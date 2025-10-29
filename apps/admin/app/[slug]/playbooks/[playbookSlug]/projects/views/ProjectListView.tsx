import { IQPanelView, PlaybookSubNavWithDropdown, getPlaybookColors, linearTokens } from '@synteraiq/design-system';
import { ProjectList } from '@/src/features/projects/ui/ProjectList';
import { useProjectIQ } from '@/src/providers/ProjectIQContext';
import { ProjectDetailsTabWrapper } from '../sidebars/ProjectDetailsTabWrapper';
import { ProjectInsightsSidebar } from '../sidebars/ProjectInsightsSidebar';
import { useFilteredQuickActions } from '@/src/hooks/use-filtered-quick-actions';
import { exportWithPermissions } from '@/src/features/compliance/hoc/export-with-permissions';
import { PERMISSIONS } from '@synteraiq/compliance-iq';
import { useRouter, usePathname, useParams, useSearchParams } from 'next/navigation';
import { CAPEX_SUBMENU_TABS_V2 } from '@/src/config/playbook-navigation-v2';

export const ProjectListViewComponent = () => {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const params = useParams();
    const slug = params?.slug as string;
    const workspaceSlug = (params as any)?.workspaceSlug as string | undefined;
    const playbookSlug = params?.playbookSlug as string;
    const prefix = workspaceSlug ? `/${slug}/workspaces/${workspaceSlug}` : `/${slug}`;
    const colors = getPlaybookColors('capex');

    // Playbook context is guaranteed by layout - no need to check
    const {
        projects, // Use all projects for client-side filtering
        selectedProject,
        handleProjectClick,
    } = useProjectIQ();

    // Get rich quick actions for Project IQ filtered by permissions
    const quickActions = useFilteredQuickActions('project');

    return (
        <IQPanelView
            inputPlaceholder="Ask about projects, budgets, timelines, or get insights..."
            quickActions={quickActions} isSidebarOpenByDefault={true}
            sidebarTabs={[
                { id: 'insights', label: 'Insights', component: <ProjectInsightsSidebar /> },
                { id: 'details', label: 'Details', component: <ProjectDetailsTabWrapper /> },
            ]}
        >
            <PlaybookSubNavWithDropdown
                playbook={{
                    name: 'AI CapEx Assistant',
                    slug: 'capex',
                    color: colors.hex
                }}
                tabs={CAPEX_SUBMENU_TABS_V2}
                baseHref={`/${slug}/playbooks/${playbookSlug}`}
                currentPath={pathname}
                onNavigate={(path) => router.push(path)}
            />

            <ProjectList
                project={projects}
                selectedProject={selectedProject}
                onSelectProject={handleProjectClick}
            />
        </IQPanelView>
    );
}

export const ProjectListView = exportWithPermissions(ProjectListViewComponent, [PERMISSIONS.CAPEX_PROJECT.READ]);
