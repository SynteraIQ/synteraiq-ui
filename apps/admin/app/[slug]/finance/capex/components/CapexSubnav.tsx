'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@synteraiq/design-system/utils/cn';

const tabs = [
  { href: '/finance/capex/insights', label: 'Insights' },
  { href: '/finance/capex/proposal/chat', label: 'Proposal Chat' },
  { href: '/finance/capex/aop/chat', label: 'AOP Chat' },
  { href: '/finance/capex/approvals/chat', label: 'Approvals Chat' },
];

export function CapexSubnav() {
  const pathname = usePathname();
  return (
    <nav className="w-full border-b border-border bg-card">
      <div className="px-4 py-2 flex gap-2">
        {tabs.map(t => {
          const active = pathname.startsWith(t.href);
          return (
            <Link
              key={t.href}
              href={t.href}
              className={cn(
                'rounded-xl px-3 py-1.5 text-sm',
                active
                  ? 'bg-primary text-primary-foreground'
                  : 'hover:bg-muted text-foreground'
              )}
              aria-current={active ? 'page' : undefined}
            >
              {t.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
