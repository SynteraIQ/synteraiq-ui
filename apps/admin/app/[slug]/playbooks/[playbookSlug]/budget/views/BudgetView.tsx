'use client';

import { useMemo } from 'react';
import { PlaybookIQPanelView } from '../../components/PlaybookIQPanelView';
import { BudgetAllocationsView } from './BudgetAllocationsView';
import { BudgetDetailsSidebar } from '../sidebars/BudgetDetailsSidebar';

/**
 * Budget View - Chat-Driven Budget Management
 *
 * Common chat session across playbook with context-aware features:
 * - Allocations spreadsheet (main view)
 * - ChatProvider auto-shows budget suggestions based on context
 * - Chat-only features: Department breakdown, movement history, analytics
 */
export const BudgetViewComponent = () => {
  const sidebarTabs = useMemo(
    () => [{ id: 'details', label: 'Budget Details', component: <BudgetDetailsSidebar /> }],
    []
  );

  return (
    <PlaybookIQPanelView
      inputPlaceholder="Ask about budgets, departments, allocations, or movements..."
      isSidebarOpenByDefault={true}
      sidebarTabs={sidebarTabs}
      sidebarWidth="narrow"
    >
      <BudgetAllocationsView />
    </PlaybookIQPanelView>
  );
};

// No permission protection on the view itself - READ is public to all authenticated users
// Only CREATE/UPDATE/DELETE/APPROVE actions require permissions (checked within the component)
export const BudgetView = BudgetViewComponent;
