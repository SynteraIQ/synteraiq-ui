'use client';

import React from 'react';

interface FlowHeaderProps {
  title: string;
  description: string;
  className?: string;
  leftAction?: React.ReactNode;
}

export const FlowHeader: React.FC<FlowHeaderProps> = ({ 
  title, 
  description, 
  className = "",
  leftAction
}) => {
  if (leftAction) {
    return (
      <div className={`mb-4 ${className}`}>
        <div className="flex items-center space-x-3">
          {leftAction}
          <div className="text-left">
            <h2 className="text-lg font-semibold text-gray-900 mb-1">{title}</h2>
            <p className="text-xs text-gray-500">{description}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`text-center mb-4 ${className}`}>
      <h2 className="text-lg font-semibold text-gray-900 mb-1">{title}</h2>
      <p className="text-xs text-gray-500">{description}</p>
    </div>
  );
};