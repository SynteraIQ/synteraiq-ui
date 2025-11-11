'use client';

import { PlaybookIQPanelView } from '../../components/PlaybookIQPanelView';
import { BudgetAllocationsView } from './BudgetAllocationsView';
import { exportWithPermissions } from '@/src/features/shared/compliance/hoc/export-with-permissions';

/**
 * Budget View - Unified budget tracking
 *
 * Shows budget allocations and utilization across departments.
 * Simplified from previous two-tab design to single unified view.
 */
export function BudgetViewComponent() {
  return (
    <PlaybookIQPanelView
      inputPlaceholder="Ask about budget allocations, utilization, or department spending..."
    >
      <BudgetAllocationsView />
    </PlaybookIQPanelView>
  );
}

// No permission protection on the view itself - READ is public to all authenticated users
// Only CREATE/UPDATE/DELETE/APPROVE actions require permissions (checked within the component)
export const BudgetView = BudgetViewComponent;
