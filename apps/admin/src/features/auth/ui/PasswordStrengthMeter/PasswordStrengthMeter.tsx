'use client';

import { useEffect, useState } from 'react';
import { cn } from '@synteraiq/design-system';
import { calculatePasswordStrength, type PasswordStrength } from '../../utils/password-validation';
import { Check, X } from 'lucide-react';

interface PasswordStrengthMeterProps {
  password: string;
  className?: string;
  showRequirements?: boolean;
}

export function PasswordStrengthMeter({ 
  password, 
  className,
  showRequirements = true 
}: PasswordStrengthMeterProps) {
  const [strength, setStrength] = useState<PasswordStrength>('weak');
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<string[]>([]);

  useEffect(() => {
    if (!password) {
      setStrength('weak');
      setScore(0);
      setFeedback([]);
      return;
    }

    const result = calculatePasswordStrength(password);
    setStrength(result.strength);
    setScore(result.score);
    setFeedback(result.feedback);
  }, [password]);

  const getStrengthColor = () => {
    switch (strength) {
      case 'weak':
        return 'bg-red-500';
      case 'medium':
        return 'bg-orange-500';
      case 'strong':
        return 'bg-green-500';
      case 'very-strong':
        return 'bg-green-600';
      default:
        return 'bg-gray-300';
    }
  };

  const getStrengthText = () => {
    if (!password) return '';
    switch (strength) {
      case 'weak':
        return 'Weak';
      case 'medium':
        return 'Medium';
      case 'strong':
        return 'Strong';
      case 'very-strong':
        return 'Very Strong';
      default:
        return '';
    }
  };

  const requirements = [
    { met: password.length >= 8, text: 'At least 8 characters' },
    { met: /[A-Z]/.test(password), text: 'One uppercase letter' },
    { met: /[a-z]/.test(password), text: 'One lowercase letter' },
    { met: /[0-9]/.test(password), text: 'One number' },
    { met: /[^A-Za-z0-9]/.test(password), text: 'One special character' },
  ];

  if (!password) return null;

  return (
    <div className={cn('space-y-2', className)}>
      {/* Strength Bar */}
      <div className="space-y-1">
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground">Password strength</span>
          {password && (
            <span className={cn(
              'text-xs font-medium',
              strength === 'weak' && 'text-red-500',
              strength === 'medium' && 'text-orange-500',
              strength === 'strong' && 'text-green-500',
              strength === 'very-strong' && 'text-green-600'
            )}>
              {getStrengthText()}
            </span>
          )}
        </div>
        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            className={cn(
              'h-full transition-all duration-300 ease-out',
              getStrengthColor()
            )}
            style={{ width: `${score}%` }}
          />
        </div>
      </div>

      {/* Requirements List */}
      {showRequirements && (
        <div className="space-y-1">
          {requirements.map((req, index) => (
            <div
              key={index}
              className={cn(
                'flex items-center gap-2 text-xs transition-all duration-200',
                req.met ? 'text-green-600' : 'text-muted-foreground'
              )}
            >
              {req.met ? (
                <Check className="h-3 w-3" />
              ) : (
                <X className="h-3 w-3" />
              )}
              <span>{req.text}</span>
            </div>
          ))}
        </div>
      )}

      {/* Feedback */}
      {feedback.length > 0 && !showRequirements && (
        <div className="text-xs text-muted-foreground">
          {feedback[0]}
        </div>
      )}
    </div>
  );
}