'use client';

import React from 'react';

interface FlowHeaderProps {
  title: string;
  description: string;
  className?: string;
}

export const FlowHeader: React.FC<FlowHeaderProps> = ({ 
  title, 
  description, 
  className = "" 
}) => {
  return (
    <div className={`text-center mb-4 ${className}`}>
      <h2 className="text-lg font-semibold text-gray-900 mb-1">{title}</h2>
      <p className="text-xs text-gray-500">{description}</p>
    </div>
  );
};