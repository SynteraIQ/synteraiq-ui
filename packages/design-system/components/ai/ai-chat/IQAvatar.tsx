'use client';

import React from 'react';
import { cn } from '../../../utils';

interface IQAvatarProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  animate?: boolean;
}

export function IQAvatar({ 
  size = 'sm', 
  className, 
  animate = false
}: IQAvatarProps) {
  const textSizeClasses = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base'
  };

  return (
    <span 
      className={cn(
        "text-primary font-medium italic",
        textSizeClasses[size],
        animate && "animate-pulse",
        className
      )}
      style={{ fontFamily: 'Georgia, serif' }}
    >
      IQ
    </span>
  );
}