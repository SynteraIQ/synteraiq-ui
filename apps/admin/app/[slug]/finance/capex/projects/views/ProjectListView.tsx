import { IQPanelView, PlaybookSubNav, getPlaybookColors, playbookTokens } from '@synteraiq/design-system';
import { ProjectList } from '@/src/features/projects/ui/ProjectList';
import { useProjectIQ } from '@/src/providers/ProjectIQContext';
import { ProjectDetailsTabWrapper } from '../sidebars/ProjectDetailsTabWrapper';
import { ProjectInsightsSidebar } from '../sidebars/ProjectInsightsSidebar';
import { useFilteredQuickActions } from '@/src/hooks/use-filtered-quick-actions';
import { exportWithPermissions } from '@/src/features/compliance/hoc/export-with-permissions';
import { PERMISSIONS } from '@synteraiq/compliance-iq';
import { useRouter, usePathname, useParams } from 'next/navigation';

export const ProjectListViewComponent = () => {
    const router = useRouter();
    const pathname = usePathname();
    const params = useParams();
    const slug = params?.slug as string;
    const workspaceSlug = (params as any)?.workspaceSlug as string | undefined;
    const prefix = workspaceSlug ? `/${slug}/account/workspaces/${workspaceSlug}` : `/${slug}`;
    const colors = getPlaybookColors('capex');
    
    const {
        projects,
        paginatedProjects,
        selectedProject,
        handleProjectClick,
        currentPage,
        totalPages,
        pageSize,
        totalCount,
        handlePageChange,
        handlePageSizeChange,
        setFilteredProjects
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
            <PlaybookSubNav
                playbook={{
                    name: 'AI CapEx Assistant',
                    slug: 'capex',
                    color: colors.hex
                }}
                tabs={[
                    { id: 'insights', label: 'AI Insights', route: '', description: 'Analytics dashboard' },
                    { id: 'aop', label: 'AOP Upload', route: '/aop', description: 'Upload annual operating plan' },
                    { id: 'projects', label: 'Projects', route: '/projects', description: 'Track projects' },
                    { id: 'proposals', label: 'Proposals', route: '/proposals', description: 'Manage proposals' },
                    { id: 'approvals', label: 'Approvals', route: '/approvals', description: 'Review approvals' },
                    { id: 'upload', label: 'Upload', route: '/upload', description: 'Upload CapEx documents' },
                    { id: 'ask', label: 'Ask', route: '/ask', description: 'Ask about CapEx' }
                ]}
                baseHref={prefix + '/finance/capex'}
                currentPath={pathname}
                onNavigate={(path) => router.push(path)}
                onBack={() => router.push(`/${slug}/account`)}
            />

            <div className={playbookTokens.spacing.page.padding}>
                <ProjectList
                    project={projects}
                    paginatedProjects={paginatedProjects}
                    selectedProject={selectedProject}
                    onSelectProject={handleProjectClick}
                    onFilteredProjectsChange={setFilteredProjects}
                    currentPage={currentPage}
                    totalPages={totalPages}
                    page_size={pageSize}
                    totalCount={totalCount}
                    onPageChange={handlePageChange}
                    onPageSizeChange={handlePageSizeChange}
                />
            </div>
        </IQPanelView>
    );
}

export const ProjectListView = exportWithPermissions(ProjectListViewComponent, [PERMISSIONS.CAPEX_PROJECT.READ]);
