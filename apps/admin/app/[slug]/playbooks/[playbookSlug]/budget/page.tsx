'use client';

import { IQPanelWrapper } from '@/src/features/platform/chat/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { PlaybookRouteProvider } from '@/src/features/platform/playbooks/providers/PlaybookRouteContext';
import { BudgetIQProvider } from '@/src/features/playbooks/capex/providers/BudgetIQContext';
import { BudgetView } from './views/BudgetView';

/**
 * Budget Page - Chat-Driven Budget Management
 *
 * URL: /{slug}/playbooks/{playbookSlug}/budget
 *
 * Common chat session across playbook with context-aware features:
 * - Main view: Budget allocations spreadsheet
 * - Chat: Auto-detects budget context and shows budget quick actions
 * - Chat-only features: Department breakdown, movement history, analytics
 *
 * Quick actions shown in chat (auto-detected):
 * - "Show department budget summary"
 * - "Budget alerts and warnings"
 * - "Compare departments"
 * - "Budget trends"
 * - "Movement history"
 * - "Compare fiscal years"
 */
export default function BudgetPage() {
  const views: IQPanelViewType[] = [
    {
      id: 'budget-allocations',
      mainComponent: <BudgetView />,
    },
  ];

  return (
    <IQPanelWrapper>
      <PlaybookRouteProvider>
        {/* BudgetIQProvider wraps IQPanel so main content and right-sidebar tabs share context */}
        <BudgetIQProvider>
          <IQPanel views={views} />
        </BudgetIQProvider>
      </PlaybookRouteProvider>
    </IQPanelWrapper>
  );
}
