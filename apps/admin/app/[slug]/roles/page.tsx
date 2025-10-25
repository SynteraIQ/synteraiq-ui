'use client';

import { Suspense, useMemo } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType, SubNav, type SubNavTab } from '@synteraiq/design-system';
import { useRequiredSlug } from '@/src/providers/SlugContext';
import { useAuth } from '@/src/providers/AuthContext';
import { RolesListView } from './views/RolesListView';
import { BusinessRolesTabView } from './views/BusinessRolesTabView';
import { RoleAssignmentsTabView } from './views/RoleAssignmentsTabView';

function RolesPageContent() {
  const { user } = useAuth();
  const { slug } = useRequiredSlug();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const userName = user?.first_name || user?.email?.split('@')[0] || 'User';
  const userRole = (user?.roles?.[0] as 'operator' | 'sme' | 'admin') || 'operator';

  // Get active tab from URL or default to 'platform'
  const activeTab = searchParams.get('tab') || 'platform';

  // Define SubNav tabs
  const tabs: SubNavTab[] = useMemo(() => [
    {
      key: 'platform',
      label: 'Platform Roles',
      href: `/${slug}/roles?tab=platform`,
      description: 'System roles and permissions'
    },
    {
      key: 'business',
      label: 'Business Roles',
      href: `/${slug}/roles?tab=business`,
      description: 'Organizational roles (HOD, CFO, SPG, etc.)'
    },
    {
      key: 'assignments',
      label: 'Assignments',
      href: `/${slug}/roles?tab=assignments`,
      description: 'View all role-to-user mappings'
    },
  ], [slug]);

  // Render content based on active tab
  const content = useMemo(() => {
    console.log('[Roles Page] Active tab:', activeTab);

    try {
      switch (activeTab) {
        case 'business':
          console.log('[Roles Page] Rendering BusinessRolesTabView');
          return <BusinessRolesTabView key="business-tab" />;
        case 'assignments':
          console.log('[Roles Page] Rendering RoleAssignmentsTabView');
          return <RoleAssignmentsTabView key="assignments-tab" />;
        case 'platform':
        default:
          console.log('[Roles Page] Rendering RolesListView');
          return (
            <RolesListView
              key="platform-tab"
              userName={userName}
              userRole={userRole}
              accountSlug={slug}
            />
          );
      }
    } catch (error) {
      console.error('[Roles Page] Error rendering content:', error);
      return (
        <div className="p-4 text-destructive">
          Error loading tab content: {String(error)}
        </div>
      );
    }
  }, [activeTab, userName, userRole, slug]);

  const views: IQPanelViewType[] = useMemo(() => [
    {
      id: 'roles-unified',
      mainComponent: (
        <div className="h-full">
          <SubNav
            tabs={tabs}
            currentPath={pathname + (activeTab ? `?tab=${activeTab}` : '')}
            onNavigate={(href) => router.push(href)}
            ariaLabel="Roles Navigation"
          />
          <div className="mt-4">
            {content}
          </div>
        </div>
      ),
    },
  ], [tabs, pathname, activeTab, content]);

  return (
    <IQPanelWrapper>
      <IQPanel views={views} />
    </IQPanelWrapper>
  );
}

export default function UnifiedRolesPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center h-64">
        <div className="text-sm text-muted-foreground">Loading...</div>
      </div>
    }>
      <RolesPageContent />
    </Suspense>
  );
}
