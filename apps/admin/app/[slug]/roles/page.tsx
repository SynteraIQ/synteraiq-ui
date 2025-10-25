'use client';

import { useState, useMemo } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType, SubNav, type SubNavTab } from '@synteraiq/design-system';
import { useRequiredSlug } from '@/src/providers/SlugContext';
import { useAuth } from '@/src/providers/AuthContext';
import { RolesListView } from './views/RolesListView';
import { BusinessRolesIQView } from '../../business-roles/views/BusinessRolesIQView';
import { RoleMappingsIQView } from '../../role-mappings/views/RoleMappingsIQView';

export default function UnifiedRolesPage() {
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
  const renderContent = () => {
    switch (activeTab) {
      case 'business':
        return <BusinessRolesIQView />;
      case 'assignments':
        return <RoleMappingsIQView />;
      case 'platform':
      default:
        return (
          <RolesListView
            userName={userName}
            userRole={userRole}
            accountSlug={slug}
          />
        );
    }
  };

  const views: IQPanelViewType[] = [
    {
      id: 'roles-unified',
      mainComponent: (
        <div>
          <SubNav
            tabs={tabs}
            currentPath={pathname + (activeTab ? `?tab=${activeTab}` : '')}
            onNavigate={(href) => router.push(href)}
            ariaLabel="Roles Navigation"
          />
          {renderContent()}
        </div>
      ),
    },
  ];

  return (
    <IQPanelWrapper>
      <IQPanel views={views} />
    </IQPanelWrapper>
  );
}
