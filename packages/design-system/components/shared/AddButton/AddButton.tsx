/**
 * AddButton Component
 * 
 * Linear-style "Add" button for list pages
 * Consistent styling and behavior across all list views
 */

'use client';

import { Button } from '../ui/Button/Button';
import { Plus } from 'lucide-react';
import { cn } from '../../../utils';

interface AddButtonProps {
  onClick: () => void;
  children: React.ReactNode;
  variant?: 'default' | 'outline';
  size?: 'sm' | 'default';
  className?: string;
  disabled?: boolean;
}

export const AddButton = ({ 
  onClick, 
  children, 
  variant = 'default',
  size = 'default',
  className,
  disabled = false
}: AddButtonProps) => {
  const sizeClasses = size === 'sm' ? 'h-8 text-xs' : 'h-9 text-sm';
  
  return (
    <Button 
      onClick={onClick}
      variant={variant}
      className={cn(
        sizeClasses,
        'gap-2',
        className
      )}
      disabled={disabled}
    >
      <Plus className="h-4 w-4" />
      {children}
    </Button>
  );
};
