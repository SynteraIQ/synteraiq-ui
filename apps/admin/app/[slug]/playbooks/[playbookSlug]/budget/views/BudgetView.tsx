'use client';

import { useState } from 'react';
import { IQPanelView, PlaybookSubNavWithDropdown, getPlaybookColors } from '@synteraiq/design-system';
import { useRouter, useParams, usePathname } from 'next/navigation';
import { CAPEX_SUBMENU_TABS_V2 } from '@/src/config/playbook-navigation-v2';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@synteraiq/design-system/shadcn/tabs';
import { BudgetAllocationsView } from './BudgetAllocationsView';
import { BudgetMovementsView } from './BudgetMovementsView';

export function BudgetView() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();
  const slug = params?.slug as string;
  const workspaceSlug = (params as any)?.workspaceSlug as string | undefined;
  const colors = getPlaybookColors('capex');

  const [activeTab, setActiveTab] = useState('allocations');

  return (
    <IQPanelView>
      {/* Playbook Sub-Navigation */}
      <PlaybookSubNavWithDropdown
        playbook={{
          name: 'AI CapEx Assistant',
          slug: 'capex',
          color: colors.hex
        }}
        tabs={CAPEX_SUBMENU_TABS_V2}
        baseHref={`/${slug}/playbooks/capex`}
        currentPath={pathname}
        onNavigate={(path) => router.push(path)}
      />

      <div className="px-6 pt-2 pb-4">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-4 h-8" style={{ backgroundColor: `${colors.hex}10` }}>
            <TabsTrigger
              value="allocations"
              className="text-xs px-3 py-1.5 data-[state=active]:bg-background"
              style={{
                color: activeTab === 'allocations' ? colors.hex : undefined,
              }}
            >
              Allocations
            </TabsTrigger>
            <TabsTrigger
              value="movements"
              className="text-xs px-3 py-1.5 data-[state=active]:bg-background"
              style={{
                color: activeTab === 'movements' ? colors.hex : undefined,
              }}
            >
              Movements
            </TabsTrigger>
          </TabsList>

          <TabsContent value="allocations" className="mt-0">
            <BudgetAllocationsView />
          </TabsContent>

          <TabsContent value="movements" className="mt-0">
            <BudgetMovementsView />
          </TabsContent>
        </Tabs>
      </div>
    </IQPanelView>
  );
}
