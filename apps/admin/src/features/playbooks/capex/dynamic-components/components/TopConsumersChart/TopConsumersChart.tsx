import { memo } from 'react';
import { cn } from '@synteraiq/design-system';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Badge,
} from '@synteraiq/design-system';
import { Trophy, Building2, FolderTree } from 'lucide-react';

import type { TopConsumersChartProps, ConsumerData } from './TopConsumersChart.types';

const metricLabels: Record<string, string> = {
  allocated: 'Allocation',
  reserved: 'Reserved',
  spent: 'Spending',
  utilization: 'Utilization',
};

const rankColors = [
  'bg-yellow-500', // Gold - 1st
  'bg-gray-400',   // Silver - 2nd
  'bg-amber-600',  // Bronze - 3rd
];

export const TopConsumersChart = memo(function TopConsumersChart({
  data,
  metric,
  entity_type,
  className,
}: TopConsumersChartProps) {
  const consumers = data ?? [];
  const maxValue = consumers.length > 0 ? Math.max(...consumers.map(c => c.value ?? 0)) : 0;

  const EntityIcon = entity_type === 'department' ? Building2 : FolderTree;
  const metricLabel = metricLabels[metric] || metric;

  if (!consumers.length) {
    return (
      <Card className={className}>
        <CardContent className="flex h-40 items-center justify-center text-muted-foreground">
          No consumer data available
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={cn('', className)}>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Trophy className="h-5 w-5 text-yellow-500" />
          Top {entity_type === 'department' ? 'Departments' : 'Categories'} by {metricLabel}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {consumers.map((consumer, index) => (
            <ConsumerRow
              key={consumer.entity_id}
              consumer={consumer}
              rank={index + 1}
              maxValue={maxValue}
              metric={metric}
              EntityIcon={EntityIcon}
            />
          ))}
        </div>
      </CardContent>
    </Card>
  );
});

interface ConsumerRowProps {
  consumer: ConsumerData;
  rank: number;
  maxValue: number;
  metric: string;
  EntityIcon: React.ComponentType<{ className?: string }>;
}

function ConsumerRow({ consumer, rank, maxValue, metric, EntityIcon }: ConsumerRowProps) {
  const barWidth = maxValue > 0 ? ((consumer.value ?? 0) / maxValue) * 100 : 0;
  const isTopThree = rank <= 3;

  const getRankDisplay = () => {
    if (rank === 1) return { emoji: '🥇', label: '1st' };
    if (rank === 2) return { emoji: '🥈', label: '2nd' };
    if (rank === 3) return { emoji: '🥉', label: '3rd' };
    return { emoji: null, label: `${rank}th` };
  };

  const rankDisplay = getRankDisplay();

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-8 text-center font-medium">
            {rankDisplay.emoji || (
              <Badge variant="outline" className="text-xs">
                {rank}
              </Badge>
            )}
          </span>
          <EntityIcon className="h-4 w-4 text-muted-foreground" />
          <span className={cn('font-medium', isTopThree && 'text-foreground')}>
            {consumer.entity_name}
          </span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <span className="font-semibold">{consumer.value_display}</span>
          {consumer.percentage_of_total !== undefined && (
            <Badge variant="secondary" className="text-xs">
              {consumer.percentage_of_total.toFixed(1)}%
            </Badge>
          )}
        </div>
      </div>

      {/* Bar */}
      <div className="ml-10 flex items-center gap-2">
        <div className="relative h-3 flex-1 overflow-hidden rounded-full bg-muted">
          <div
            className={cn(
              'absolute inset-y-0 left-0 rounded-full transition-all',
              isTopThree ? rankColors[rank - 1] : 'bg-primary/60'
            )}
            style={{ width: `${barWidth}%` }}
          />
        </div>
        {consumer.total_budget_display && (
          <span className="w-24 text-right text-xs text-muted-foreground">
            of {consumer.total_budget_display}
          </span>
        )}
      </div>
    </div>
  );
}
