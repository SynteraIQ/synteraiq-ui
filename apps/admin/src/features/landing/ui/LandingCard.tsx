'use client';

import React from 'react';
import Link from 'next/link';
import { LucideIcon, ChevronRight } from 'lucide-react';
import { cn } from '@synteraiq/design-system';

export interface LandingCardProps {
  id?: string;
  title: string;
  description: string;
  icon: LucideIcon;
  href?: string;
  status?: 'Active' | 'Beta' | 'Coming Q2' | 'Coming Q3' | 'Coming Q4' | 'Roadmap' | 'In Development' | 'Future';
  statusColor?: 'green' | 'yellow' | 'blue' | 'purple' | 'gray';
  available?: boolean;
  bullets?: string[];
  size?: 'default' | 'large';
}

export function LandingCard({
  id,
  title,
  description,
  icon: Icon,
  href,
  status = 'Active',
  statusColor = 'green',
  available = true,
  bullets = [],
  size = 'default'
}: LandingCardProps) {
  // Status badge colors
  const statusColors = {
    green: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-green-200',
    yellow: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400 border-yellow-200',
    blue: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 border-blue-200',
    purple: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400 border-purple-200',
    gray: 'bg-gray-100 text-gray-600 dark:bg-gray-800/30 dark:text-gray-400 border-gray-200'
  };

  const cardContent = (
    <div className={cn(
      "relative h-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800",
      "rounded-xl shadow-sm p-5 transition-all duration-200",
      available && href && "hover:shadow-md hover:border-primary/30 hover:-translate-y-0.5",
      !available && "opacity-60",
      size === 'large' && "p-6"
    )}>
      {/* Status Badge */}
      {status && (
        <div className="absolute top-3 right-3">
          <span className={cn(
            "inline-flex items-center px-2 py-0.5 text-[10px] font-medium rounded-full border",
            statusColors[statusColor]
          )}>
            {status}
          </span>
        </div>
      )}

      {/* Icon and Title */}
      <div className="flex items-start space-x-3 mb-4">
        {/* Icon */}
        <div className="flex-shrink-0">
          <div className={cn(
            "w-10 h-10 rounded-lg flex items-center justify-center",
            available
              ? "bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20"
              : "bg-gray-100 dark:bg-gray-800"
          )}>
            <Icon className={cn(
              "w-5 h-5",
              available ? "text-blue-600 dark:text-blue-400" : "text-gray-400 dark:text-gray-600"
            )} />
          </div>
        </div>

        {/* Title */}
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate">
            {title}
          </h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            {description}
          </p>
        </div>
      </div>

      {/* Bullets */}
      {bullets.length > 0 && (
        <ul className="space-y-1.5 mb-4">
          {bullets.slice(0, 3).map((bullet, index) => (
            <li key={index} className="flex items-start text-xs text-gray-600 dark:text-gray-300">
              <span className="text-gray-400 mr-1.5">•</span>
              <span className="line-clamp-1">{bullet}</span>
            </li>
          ))}
        </ul>
      )}

      {/* Action indicator */}
      {available && href && (
        <div className="absolute bottom-3 right-3">
          <ChevronRight className="w-4 h-4 text-gray-400" />
        </div>
      )}
    </div>
  );

  // Wrap in Link if available and has href
  if (available && href) {
    return (
      <Link href={href} className="block">
        {cardContent}
      </Link>
    );
  }

  return cardContent;
}