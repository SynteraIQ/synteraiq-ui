'use client';

import { cn } from "@synteraiq/design-system";
import { TrendingUp, Info } from 'lucide-react';

interface AmountWithThresholdProps {
  amount: number;
  amountDisplay: string;
  approvalLevel: string;
  approvalLevelCode: string;
  approvalLevelColor: string;
  thresholdIndicator: string;
  showDetails?: boolean;
}

export function AmountWithThreshold({
  amount,
  amountDisplay,
  approvalLevel,
  approvalLevelCode,
  approvalLevelColor,
  thresholdIndicator,
  showDetails = true
}: AmountWithThresholdProps) {
  
  const getColorClasses = (color: string) => {
    const colors: Record<string, string> = {
      green: 'text-green-600 bg-green-50 border-green-200',
      blue: 'text-blue-600 bg-blue-50 border-blue-200',
      purple: 'text-purple-600 bg-purple-50 border-purple-200',
      orange: 'text-orange-600 bg-orange-50 border-orange-200',
      red: 'text-red-600 bg-red-50 border-red-200'
    };
    return colors[color] || colors.blue;
  };

  const getBadgeColor = (color: string) => {
    const colors: Record<string, string> = {
      green: 'bg-green-100 text-green-700',
      blue: 'bg-blue-100 text-blue-700',
      purple: 'bg-purple-100 text-purple-700',
      orange: 'bg-orange-100 text-orange-700',
      red: 'bg-red-100 text-red-700'
    };
    return colors[color] || colors.blue;
  };

  return (
    <div className="inline-flex items-center gap-2">
      {/* Amount Display */}
      <span className="font-semibold text-gray-900 dark:text-white">
        {amountDisplay}
      </span>
      
      {/* Approval Level Badge */}
      <span className={cn(
        "px-2 py-0.5 rounded-full text-xs font-medium",
        getBadgeColor(approvalLevelColor)
      )}>
        {approvalLevelCode}
      </span>
      
      {/* Threshold Indicator (on hover) */}
      {showDetails && (
        <div className="relative group">
          <Info className="w-3 h-3 text-gray-400 cursor-help" />
          
          <div className="absolute left-0 bottom-full mb-2 hidden group-hover:block z-10">
            <div className={cn(
              "p-2 rounded-lg border whitespace-nowrap text-xs",
              getColorClasses(approvalLevelColor)
            )}>
              <p className="font-medium">{approvalLevel}</p>
              <p className="opacity-75">{thresholdIndicator}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}