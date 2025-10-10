/**
 * Connection status indicator component
 */

import React from 'react';
import { Wifi, WifiOff, AlertCircle } from 'lucide-react';
import { cn } from '@synteraiq/design-system';

interface ConnectionStatusIndicatorProps {
  connectionQuality: 'good' | 'slow' | 'offline';
  className?: string;
  showText?: boolean;
}

export function ConnectionStatusIndicator({
  connectionQuality,
  className,
  showText = true
}: ConnectionStatusIndicatorProps) {
  const getStatusConfig = () => {
    switch (connectionQuality) {
      case 'good':
        return {
          icon: Wifi,
          text: 'Online',
          color: 'text-green-600',
          bgColor: 'bg-green-100',
          borderColor: 'border-green-200'
        };
      case 'slow':
        return {
          icon: AlertCircle,
          text: 'Slow Connection',
          color: 'text-yellow-600',
          bgColor: 'bg-yellow-100',
          borderColor: 'border-yellow-200'
        };
      case 'offline':
        return {
          icon: WifiOff,
          text: 'Offline',
          color: 'text-red-600',
          bgColor: 'bg-red-100',
          borderColor: 'border-red-200'
        };
    }
  };

  const config = getStatusConfig();
  const Icon = config.icon;

  return (
    <div
      className={cn(
        'inline-flex items-center gap-1.5 px-2 py-1 rounded-full border',
        config.bgColor,
        config.borderColor,
        className
      )}
    >
      <Icon className={cn('h-3.5 w-3.5', config.color)} />
      {showText && (
        <span className={cn('text-xs font-medium', config.color)}>
          {config.text}
        </span>
      )}
    </div>
  );
}