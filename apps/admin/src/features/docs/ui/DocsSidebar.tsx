'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { docsNavPillars } from '../config/docsNav';
import { cn } from '@synteraiq/design-system';

export function DocsSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 shrink-0 border-r border-border bg-muted/30 p-4 overflow-y-auto">
      <nav className="space-y-6">
        {docsNavPillars.sort((a, b) => a.order - b.order).map((pillar) => (
          <div key={pillar.title}>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
              {pillar.title}
            </h3>
            <div className="space-y-4">
              {pillar.sections.sort((a, b) => a.order - b.order).map((section) => (
                <div key={section.title}>
                  <h4 className="text-xs font-medium text-muted-foreground/80 mb-1.5 px-3">
                    {section.title}
                  </h4>
                  <ul className="space-y-1">
                    {section.items.map((item) => {
                      const isActive =
                        pathname === item.href ||
                        (item.href !== '/docs' && pathname?.startsWith(item.href));
                      return (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            className={cn(
                              'block rounded-md px-3 py-2 text-sm transition-colors',
                              isActive
                                ? 'bg-primary text-primary-foreground font-medium'
                                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                            )}
                          >
                            {item.title}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        ))}
      </nav>
    </aside>
  );
}
