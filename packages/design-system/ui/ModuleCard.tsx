'use client';

import { LucideIcon } from 'lucide-react';
import { Card, Badge } from '..';
import { cn } from '..';

interface ModuleCardProps {
  title: string;
  description: string;
  icon?: LucideIcon;
  href?: string;
  badge?: string;
  badgeVariant?: 'default' | 'secondary' | 'outline' | 'destructive';
  disabled?: boolean;
  highlight?: boolean;
  additionalInfo?: string;
  compact?: boolean;
  subModules?: Array<{
    name: string;
    status: 'active' | 'coming';
    href?: string;
  }>;
  onClick?: () => void;
  onSubModuleClick?: (href: string) => void;
  className?: string;
}

export function ModuleCard({
  title,
  description,
  icon: Icon,
  href,
  badge,
  badgeVariant = 'outline',
  disabled = false,
  highlight = false,
  additionalInfo,
  compact = false,
  subModules,
  onClick,
  onSubModuleClick,
  className
}: ModuleCardProps) {
  return (
    <Card
      className={cn(
        "transition-all cursor-pointer group",
        compact ? "p-4" : "p-6",
        disabled 
          ? "opacity-60 hover:opacity-70" 
          : "hover:shadow-lg hover:scale-[1.02]",
        highlight && "border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-transparent",
        className
      )}
      onClick={onClick}
    >
      <div className="flex items-start gap-2 mb-2">
        {Icon && (
          <div className={cn(
            "rounded-lg transition-colors flex-shrink-0",
            compact ? "p-1.5" : "p-2",
            disabled 
              ? "bg-muted" 
              : "bg-primary/10 group-hover:bg-primary/20"
          )}>
            <Icon className={cn("text-primary", compact ? "h-3.5 w-3.5" : "h-4 w-4")} />
          </div>
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className={cn(
              "font-semibold group-hover:text-primary transition-colors truncate",
              compact ? "text-sm" : "text-base"
            )}>
              {title}
            </h3>
            {badge && (
              <Badge 
                variant={
                  badge === 'Active' ? 'default' :
                  badge === 'In Development' ? 'outline' :
                  badge === 'Future' ? 'secondary' :
                  badge === 'Beta' ? 'secondary' :
                  badgeVariant
                }
                className={cn(
                  "text-xs flex-shrink-0",
                  badge === 'Active' && "bg-green-500 text-white border-green-500",
                  badge === 'In Development' && "bg-yellow-500 text-white border-yellow-500",
                  badge === 'Future' && "bg-gray-500 text-white border-gray-500"
                )}
              >
                {badge}
              </Badge>
            )}
          </div>
        </div>
      </div>
      <p className={cn("text-muted-foreground", compact ? "text-xs mb-2" : "text-sm mb-3")}>
        {description}
      </p>
      
      {(additionalInfo || subModules) && (
        <div className="space-y-2">
          {additionalInfo && (
            <p className="text-xs text-muted-foreground">
              {additionalInfo}
            </p>
          )}
        
        {subModules && (
          <div className="flex flex-wrap gap-2 mt-3">
            {subModules.map((sub, idx) => (
              <Badge
                key={idx}
                variant={sub.status === 'active' ? 'default' : 'outline'}
                className={cn(
                  "text-xs",
                  sub.href 
                    ? "cursor-pointer hover:scale-105 transition-transform" 
                    : sub.status === 'coming' 
                      ? "opacity-60 cursor-not-allowed" 
                      : ""
                )}
                onClick={(e) => {
                  e.stopPropagation();
                  // Navigate to sub-module if it has an href and is active
                  if (sub.href && sub.status === 'active' && onSubModuleClick) {
                    onSubModuleClick(sub.href);
                  }
                }}
              >
                {sub.name}
              </Badge>
            ))}
          </div>
        )}
        </div>
      )}
    </Card>
  );
}