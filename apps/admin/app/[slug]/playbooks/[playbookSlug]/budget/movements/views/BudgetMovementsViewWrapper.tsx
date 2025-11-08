'use client';

import { PlaybookIQPanelView } from '../../../components/PlaybookIQPanelView';
import { BudgetMovementsView as BudgetMovementsContent } from '../../views/BudgetMovementsView';

/**
 * Budget Movements View - Wrapped with PlaybookIQPanelView
 *
 * Shows budget movement history and transactions
 */
export function BudgetMovementsView() {
  return (
    <PlaybookIQPanelView
      inputPlaceholder="Ask about budget movements, transfers, or transaction history..."
    >
      <BudgetMovementsContent />
    </PlaybookIQPanelView>
  );
}
