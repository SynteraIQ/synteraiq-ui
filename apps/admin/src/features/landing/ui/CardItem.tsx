'use client';

import React from 'react';
import { Card, Badge } from '@synteraiq/design-system';
import * as Icons from 'lucide-react';
import { cn } from '@synteraiq/design-system';

export interface CardItemProps {
  name: string;
  subtitle?: string;
  description: string;
  icon?: string;
  status?: 'active' | 'beta' | 'coming-soon';
  href?: string;
  className?: string;
  onClick?: () => void;
}

export function CardItem({
  name,
  subtitle,
  description,
  icon,
  status,
  href,
  className,
  onClick
}: CardItemProps) {
  // Get the icon component dynamically
  const IconComponent = icon ? (Icons as any)[icon] : null;

  // Determine if the card should be interactive
  const isInteractive = (href || onClick) && status === 'active';

  // Status badge configuration
  const statusConfig = {
    'active': { label: 'Active', className: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' },
    'beta': { label: 'Beta', className: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400' },
    'coming-soon': { label: 'Coming Soon', className: 'bg-gray-100 text-gray-600 dark:bg-gray-800/30 dark:text-gray-400' }
  };

  const cardContent = (
    <Card
      role="article"
      aria-label={`${name} - ${description}`}
      className={cn(
        "relative h-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl shadow-sm p-5 transition-all duration-200",
        isInteractive && "hover:shadow-md hover:border-primary/30 cursor-pointer",
        !isInteractive && status === 'coming-soon' && "opacity-60",
        className
      )}
    >
      {/* Status Badge */}
      {status && (
        <div className="absolute top-3 right-3">
          <Badge
            variant="outline"
            className={cn(
              "text-[10px] px-1.5 py-0.5 border-0",
              statusConfig[status].className
            )}
          >
            {statusConfig[status].label}
          </Badge>
        </div>
      )}

      {/* Icon and Title */}
      <div className="flex items-start gap-3 mb-2">
        {IconComponent && (
          <div className={cn(
            "p-2 rounded-lg",
            status === 'active'
              ? "bg-primary/10 text-primary"
              : "bg-muted/50 text-muted-foreground"
          )}>
            <IconComponent className="h-4 w-4" aria-hidden="true" />
          </div>
        )}
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate">
            {name}
          </h3>
          {subtitle && (
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 truncate">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {/* Description */}
      <p className="text-xs text-gray-700 dark:text-gray-300 line-clamp-2">
        {description}
      </p>

      {/* Active indicator dot */}
      {status === 'active' && (
        <div className="absolute bottom-3 right-3">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
        </div>
      )}
    </Card>
  );

  // Wrap in Link or button if interactive
  if (isInteractive) {
    if (href) {
      const Link = require('next/link').default;
      return (
        <Link href={href} className="block">
          {cardContent}
        </Link>
      );
    } else if (onClick) {
      return (
        <button onClick={onClick} className="block w-full text-left">
          {cardContent}
        </button>
      );
    }
  }

  return cardContent;
}