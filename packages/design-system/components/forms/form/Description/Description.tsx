import { cn } from '../../../../utils/cn';

interface DescriptionProps {
  children: React.ReactNode;
  error?: boolean;
  className?: string;
}

export function Description({ children, error, className }: DescriptionProps) {
  return (
    <p
      className={cn(
        'text-xs mt-1',
        error ? 'text-red-600' : 'text-gray-500',
        className
      )}
    >
      {children}
    </p>
  );
}