'use client';

import { PlaybookIQPanelView } from '../../components/PlaybookIQPanelView';
import { BudgetAllocationsView } from './BudgetAllocationsView';
import { BudgetIQProvider } from '@/src/features/playbooks/capex/providers/BudgetIQContext';

/**
 * Budget View - Unified budget tracking with multi-year data
 *
 * Shows budget allocations and utilization across departments.
 * Supports both list and spreadsheet views with year columns.
 */
export function BudgetViewComponent() {
  return (
    <BudgetIQProvider>
      <PlaybookIQPanelView
        inputPlaceholder="Ask about budget allocations, utilization, or department spending..."
      >
        <BudgetAllocationsView />
      </PlaybookIQPanelView>
    </BudgetIQProvider>
  );
}

// No permission protection on the view itself - READ is public to all authenticated users
// Only CREATE/UPDATE/DELETE/APPROVE actions require permissions (checked within the component)
export const BudgetView = BudgetViewComponent;
