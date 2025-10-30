/**
 * BudgetIndicator Component
 * 
 * Compact budget indicator for list views
 * Shows available budget with visual bar
 */

import { TrendingUp, TrendingDown } from 'lucide-react';

interface BudgetIndicatorProps {
  available: number;
  total: number;
  unit?: 'L' | 'Cr' | 'auto';
  showBar?: boolean;
  compact?: boolean;
}

export const BudgetIndicator = ({
  available,
  total,
  unit = 'auto',
  showBar = true,
  compact = false
}: BudgetIndicatorProps) => {
  
  const formatAmount = (amount: number, forceUnit?: string) => {
    const useUnit = forceUnit || unit;
    
    if (useUnit === 'Cr' || (useUnit === 'auto' && amount >= 10000000)) {
      return `₹${(amount / 10000000).toFixed(2)} Cr`;
    } else if (useUnit === 'L' || (useUnit === 'auto' && amount >= 100000)) {
      return `₹${(amount / 100000).toFixed(2)} L`;
    } else {
      return `₹${amount.toLocaleString('en-IN')}`;
    }
  };

  const availablePercent = total > 0 ? (available / total) * 100 : 0;
  const isLow = availablePercent < 20;
  const isModerate = availablePercent >= 20 && availablePercent < 50;

  const getColor = () => {
    if (isLow) return 'text-red-600';
    if (isModerate) return 'text-amber-600';
    return 'text-emerald-600';
  };

  const getBarColor = () => {
    if (isLow) return 'bg-red-500';
    if (isModerate) return 'bg-amber-500';
    return 'bg-emerald-500';
  };

  const Icon = availablePercent > 50 ? TrendingUp : TrendingDown;

  if (compact) {
    return (
      <div className="flex items-center gap-2">
        <Icon className={`h-3.5 w-3.5 ${getColor()}`} />
        <span className={`text-sm font-medium ${getColor()}`}>
          {formatAmount(available)}
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground">Available</span>
        <span className={`text-sm font-semibold ${getColor()}`}>
          {formatAmount(available)} / {formatAmount(total)}
        </span>
      </div>
      
      {showBar && (
        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <div
            className={`h-full ${getBarColor()} transition-all duration-300`}
            style={{ width: `${availablePercent}%` }}
          />
        </div>
      )}
      
      {showBar && (
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground">
            {availablePercent.toFixed(1)}% available
          </span>
          {isLow && (
            <span className="text-xs text-red-600 font-medium">
              Low budget!
            </span>
          )}
        </div>
      )}
    </div>
  );
};

