'use client';

import { useState } from 'react';
import { IQPanelView } from '@synteraiq/design-system';
import { PlaybookIQPanelView } from '../../components/PlaybookIQPanelView';
import { useRouter, useParams } from 'next/navigation';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@synteraiq/design-system/shadcn/tabs';
import { BudgetAllocationsView } from './BudgetAllocationsView';
import { BudgetMovementsView } from './BudgetMovementsView';

export function BudgetView() {
  const router = useRouter();
  const params = useParams();
  const slug = params?.slug as string;
  const workspaceSlug = (params as any)?.workspaceSlug as string | undefined;

  const [activeTab, setActiveTab] = useState('allocations');

  return (
    <PlaybookIQPanelView>

      <div className="px-6 pt-2 pb-4">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-4 h-8">
            <TabsTrigger
              value="allocations"
              className="text-xs px-3 py-1.5 data-[state=active]:bg-background"
            >
              Allocations
            </TabsTrigger>
            <TabsTrigger
              value="movements"
              className="text-xs px-3 py-1.5 data-[state=active]:bg-background"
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
    </PlaybookIQPanelView>
  );
}
