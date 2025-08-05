'use client';

import React from 'react';
import { Card, CardContent } from '../../ui/Card/Card';
import { ArrowRight } from 'lucide-react';

interface FlowCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  href?: string;
  gradient: string;
  onClick?: () => void;
  disabled?: boolean;
}

export const FlowCard: React.FC<FlowCardProps> = ({ 
  title, 
  description, 
  icon, 
  href, 
  gradient, 
  onClick,
  disabled = false
}) => {
  const handleClick = () => {
    if (disabled) return;
    if (onClick) {
      onClick();
    } else if (href && typeof window !== 'undefined') {
      window.location.href = href;
    }
  };

  return (
    <Card 
      className={`transition-all duration-200 border border-gray-200 ${
        disabled 
          ? 'cursor-not-allowed opacity-50' 
          : 'cursor-pointer hover:shadow-md hover:scale-[1.02]'
      }`}
      onClick={handleClick}
    >
      <CardContent className="px-1">
        <div className="flex items-center space-x-2">
          <div className={`w-8 h-8 ${disabled ? 'bg-gray-300' : gradient} rounded-md flex items-center justify-center flex-shrink-0`}>
            <div className={disabled ? "text-gray-500" : "text-white"}>
              {React.isValidElement(icon) ? 
                React.cloneElement(icon, { className: "h-4 w-4" } as any) : 
                icon
              }
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <h3 className={`font-medium text-xs truncate ${
              disabled ? 'text-gray-400' : 'text-gray-900'
            }`}>{title}</h3>
            <p className={`text-xs ${
              disabled ? 'text-gray-400' : 'text-gray-500'
            }`}>{description}</p>
          </div>
          <ArrowRight className={`h-3 w-3 flex-shrink-0 ${
            disabled ? 'text-gray-300' : 'text-gray-400'
          }`} />
        </div>
      </CardContent>
    </Card>
  );
};