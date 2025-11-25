'use client';

import { PlaybookIQPanelView } from '../../components/PlaybookIQPanelView';
import { BudgetAllocationsView } from './BudgetAllocationsView';
import { BudgetIQProvider } from '@/src/features/playbooks/capex/providers/BudgetIQContext';

/**
 * Budget View - Chat-Driven Budget Management
 *
 * Common chat session across playbook with context-aware features:
 * - Allocations spreadsheet (main view)
 * - ChatProvider auto-shows budget suggestions based on context
 * - Chat-only features: Department breakdown, movement history, analytics
 */
export const BudgetViewComponent = () => {
  return (
    <BudgetIQProvider>
      <PlaybookIQPanelView
        inputPlaceholder="Ask about budgets, departments, allocations, or movements..."
      >
        <BudgetAllocationsView />
      </PlaybookIQPanelView>
    </BudgetIQProvider>
  );
};

// No permission protection on the view itself - READ is public to all authenticated users
// Only CREATE/UPDATE/DELETE/APPROVE actions require permissions (checked within the component)
export const BudgetView = BudgetViewComponent;
