'use client';

import { ArrowLeft } from 'lucide-react';
import { Button } from '../ui/Button/Button';

interface BackButtonProps {
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
}

export function BackButton({ onClick, disabled = false, className = '' }: BackButtonProps) {
  const handleClick = () => {
    if (onClick) {
      onClick();
    } else if (typeof window !== 'undefined') {
      window.history.back();
    }
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      className={`h-8 w-8 p-0 flex-shrink-0 hover:bg-accent/50 ${className}`}
      onClick={handleClick}
      disabled={disabled}
      title="Go back"
    >
      <ArrowLeft className="h-4 w-4" />
    </Button>
  );
}

