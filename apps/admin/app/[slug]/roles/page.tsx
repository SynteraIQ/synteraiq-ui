'use client';

import { Suspense, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType, Button } from '@synteraiq/design-system';
import { useRequiredSlug } from '@/src/providers/SlugContext';
import { useAuth } from '@/src/providers/AuthContext';
import { RolesListView } from './views/RolesListView';
import { BusinessRolesTabView } from './views/BusinessRolesTabView';
import { RoleAssignmentsTabView } from './views/RoleAssignmentsTabView';

function RolesPageContent() {
  const { user } = useAuth();
  const { slug } = useRequiredSlug();
  const router = useRouter();
  const searchParams = useSearchParams();

  const userName = user?.first_name || user?.email?.split('@')[0] || 'User';
  const userRole = (user?.roles?.[0] as 'operator' | 'sme' | 'admin') || 'operator';

  // Get active tab from URL or default to 'platform'
  const activeTab = searchParams.get('tab') || 'platform';

  // Render content based on active tab - no memoization
  const renderContent = () => {
    console.log('[Roles Page] Active tab:', activeTab);

    switch (activeTab) {
      case 'business':
        return <BusinessRolesTabView />;
      case 'assignments':
        return <RoleAssignmentsTabView />;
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
        <div className="h-full">
          {/* Simple Tab Navigation */}
          <div className="flex items-center gap-1 border-b border-border pb-2 mb-4">
            <Button
              variant={activeTab === 'platform' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => router.push(`/${slug}/roles?tab=platform`)}
            >
              Platform Roles
            </Button>
            <Button
              variant={activeTab === 'business' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => router.push(`/${slug}/roles?tab=business`)}
            >
              Business Roles
            </Button>
            <Button
              variant={activeTab === 'assignments' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => router.push(`/${slug}/roles?tab=assignments`)}
            >
              Assignments
            </Button>
          </div>
          <div>
            {renderContent()}
          </div>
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
