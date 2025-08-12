import { ReactNode } from 'react';

interface WhenProps {
  condition: boolean;
  children: ReactNode;
}

export function When({ condition, children }: WhenProps) {
  if (!condition) return null;
  return <>{children}</>;
}