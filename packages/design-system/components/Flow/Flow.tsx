'use client';

import React from 'react';
import { FlowCard } from '../FlowCard/FlowCard';

interface FlowOption {
  title: string;
  description: string;
  icon: React.ReactNode;
  href?: string;
  gradient: string;
  onClick?: () => void;
  disabled?: boolean;
}

interface FlowProps {
  options: FlowOption[];
  className?: string;
}

export const Flow: React.FC<FlowProps> = ({ options, className = "" }) => {
  return (
    <div className={`space-y-2 ${className}`}>
      {options.map((option, index) => (
        <FlowCard key={index} {...option} />
      ))}
    </div>
  );
};