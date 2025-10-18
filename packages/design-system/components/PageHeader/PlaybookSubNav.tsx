'use client';

import { Button } from '../ui/Button/Button';
import { BackButton } from './BackButton';

interface NavTab {
  id: string;
  label: string;
  route: string;
  description?: string;
}

interface PlaybookSubNavProps {
  playbook: {
    name: string;
    slug: string;
    color: string;
  };
  tabs: NavTab[];
  baseHref: string;
  currentPath: string;
  onNavigate: (path: string) => void;
  onBack?: () => void;
}

/**
 * PlaybookSubNav - Horizontal tab navigation for playbook pages
 * 
 * Linear-style navigation with back button and tabs
 * 
 * @example
 * <PlaybookSubNav
 *   playbook={{ name: 'AI CapEx Assistant', slug: 'capex', color: '#10b981' }}
 *   tabs={[
 *     { id: 'insights', label: 'AI Insights', route: '' },
 *     { id: 'upload', label: 'Upload', route: '/upload' }
 *   ]}
 *   baseHref="/{slug}/finance/capex"
 *   currentPath={pathname}
 *   onNavigate={(path) => router.push(path)}
 * />
 */
export function PlaybookSubNav({ playbook, tabs, baseHref, currentPath, onNavigate, onBack }: PlaybookSubNavProps) {
  const isActive = (route: string) => {
    const fullRoute = `${baseHref}${route}`;
    return currentPath === fullRoute;
  };

  return (
    <div className="border-b border-border bg-background sticky top-0 z-20 shadow-sm">
      <div className="px-6 py-2.5">
        <div className="flex items-center gap-3 overflow-x-auto scrollbar-hide">
          {/* Back button */}
          <BackButton onClick={onBack} />

          {/* Visual separator */}
          <div className="h-5 w-px bg-border flex-shrink-0" />

          {/* Tabs */}
          <div className="flex items-center gap-1.5">
            {tabs.map((tab) => {
              const active = isActive(tab.route);
              return (
                <Button
                  key={tab.id}
                  variant={active ? 'default' : 'ghost'}
                  size="sm"
                  className={`h-8 px-3.5 text-xs font-medium whitespace-nowrap transition-all ${
                    active 
                      ? 'shadow-sm' 
                      : 'hover:bg-accent/50 text-muted-foreground hover:text-foreground'
                  }`}
                  onClick={() => onNavigate(`${baseHref}${tab.route}`)}
                  title={tab.description}
                >
                  {tab.label}
                </Button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

