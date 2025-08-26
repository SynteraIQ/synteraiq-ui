'use client';

import { LucideIcon } from 'lucide-react';
import { Card } from '../';
import { cn } from '../';

interface ProgressCardProps {
  title: string;
  items: Array<{
    label: string;
    value: number;
    color: string;
  }>;
  icon?: LucideIcon;
  className?: string;
}

export function ProgressCard({ title, items, icon: Icon, className }: ProgressCardProps) {
  const total = items.reduce((sum, item) => sum + item.value, 0);

  return (
    <Card className={cn("p-4 border", className)}>
      <div className="flex items-center gap-2 mb-4">
        {Icon && <Icon className="h-4 w-4 text-primary" />}
        <h4 className="text-sm font-semibold text-foreground">{title}</h4>
      </div>
      
      {/* Progress Bar */}
      <div className="w-full bg-muted rounded-full h-3 mb-4 overflow-hidden flex">
        {items.map((item, index) => (
          <div
            key={index}
            className={cn("h-full transition-all", item.color)}
            style={{ width: `${total > 0 ? (item.value / total) * 100 : 0}%` }}
          />
        ))}
      </div>

      {/* Legend */}
      <div className="space-y-2">
        {items.map((item, index) => (
          <div key={index} className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <div className={cn("w-3 h-3 rounded-full", item.color)} />
              <span className="text-muted-foreground">{item.label}</span>
            </div>
            <span className="font-medium text-foreground">
              {item.value} ({total > 0 ? Math.round((item.value / total) * 100) : 0}%)
            </span>
          </div>
        ))}
      </div>
    </Card>
  );
}