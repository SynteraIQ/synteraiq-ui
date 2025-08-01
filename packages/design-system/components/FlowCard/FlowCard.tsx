'use client';

import React from 'react';
import { Card, CardContent } from '../Card/Card';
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
      <CardContent className="p-3">
        <div className="flex items-center space-x-3">
          <div className={`w-10 h-10 ${disabled ? 'bg-gray-300' : gradient} rounded-lg flex items-center justify-center flex-shrink-0`}>
            <div className={disabled ? "text-gray-500" : "text-white"}>
              {React.isValidElement(icon) ? 
                React.cloneElement(icon, { className: "h-5 w-5" } as any) : 
                icon
              }
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <h3 className={`font-medium text-sm truncate ${
              disabled ? 'text-gray-400' : 'text-gray-900'
            }`}>{title}</h3>
            <p className={`text-xs line-clamp-2 ${
              disabled ? 'text-gray-400' : 'text-gray-500'
            }`}>{description}</p>
          </div>
          <ArrowRight className={`h-4 w-4 flex-shrink-0 ${
            disabled ? 'text-gray-300' : 'text-gray-400'
          }`} />
        </div>
      </CardContent>
    </Card>
  );
};