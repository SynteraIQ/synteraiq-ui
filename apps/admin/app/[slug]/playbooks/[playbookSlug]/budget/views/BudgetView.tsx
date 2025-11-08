'use client';

import { PlaybookIQPanelView } from '../../components/PlaybookIQPanelView';
import { BudgetAllocationsView } from './BudgetAllocationsView';

/**
 * Budget View - Unified budget tracking
 *
 * Shows budget allocations and utilization across departments.
 * Simplified from previous two-tab design to single unified view.
 */
export function BudgetView() {
  return (
    <PlaybookIQPanelView
      inputPlaceholder="Ask about budget allocations, utilization, or department spending..."
    >
      <BudgetAllocationsView />
    </PlaybookIQPanelView>
  );
}
