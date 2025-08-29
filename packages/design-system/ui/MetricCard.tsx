'use client';

import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';
import { Card } from '..';
import { cn } from '..';

interface MetricCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  subtitle?: string;
  color?: 'default' | 'success' | 'warning' | 'danger' | 'info';
  className?: string;
}

export function MetricCard({
  title,
  value,
  icon: Icon,
  trend,
  subtitle,
  color = 'default',
  className
}: MetricCardProps) {

  const colorStyles = {
    default: 'bg-background border-border',
    success: 'bg-emerald-500 border-emerald-200 ',
    warning: 'bg-amber-500 border-amber-200',
    danger: 'bg-red-500 border-red-200',
    info: 'bg-blue-500 border-blue-200',
  };

  const iconColors = {
    default: 'text-muted-foreground',
    success: 'text-white',
    warning: 'text-white',
    danger: 'text-white',
    info: 'text-white',
  };

  return (
    <Card className={cn(
      "p-3 xl:p-4 transition-all hover:shadow-md border",
      colorStyles[color],
      className
    )}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <p className={cn("text-xs font-medium text-muted-foreground uppercase tracking-wider mb-0.5 xl:mb-1", iconColors[color])}>
            {title}
          </p>
          <p className="text-xl xl:text-2xl font-bold text-foreground break-words">
            {value}
          </p>
          {subtitle && (
            <p className={cn("text-xs text-muted-foreground mt-0.5 xl:mt-1", iconColors[color])}>
              {subtitle}
            </p>
          )}
          {trend && (
            <div className="flex items-center gap-1 mt-1.5 xl:mt-2">
              {trend.isPositive ? (
                <TrendingUp className="h-3 w-3 text-emerald-600" />
              ) : (
                <TrendingDown className="h-3 w-3 text-red-600" />
              )}
              <span className={cn(
                "text-xs font-medium",
                trend.isPositive ? "text-emerald-600" : "text-red-600"
              )}>
                {trend.value}%
              </span>
            </div>
          )}
        </div>
        <div className={cn(
          "p-1.5 xl:p-2 rounded-lg flex-shrink-0",
          iconColors[color]
        )}>
          <Icon className="h-4 w-4 xl:h-5 xl:w-5 bg-transparent" />
        </div>
      </div>
    </Card>
  );
}