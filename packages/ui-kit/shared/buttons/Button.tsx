import { Button as ShadButton, ButtonProps } from '@/components/ui/button';

export const Button = ({
  children,
  ...props
}: { children: React.ReactNode } & ButtonProps) => {
  return <ShadButton {...props}>{children}</ShadButton>;
};
