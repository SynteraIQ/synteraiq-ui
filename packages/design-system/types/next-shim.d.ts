declare module 'next/link' {
  import * as React from 'react';
  type LinkProps = {
    href: string;
    className?: string;
    children?: React.ReactNode;
  } & React.AnchorHTMLAttributes<HTMLAnchorElement>;
  const Link: React.ForwardRefExoticComponent<LinkProps>;
  export default Link;
}

declare module 'next/navigation' {
  export function usePathname(): string;
}
