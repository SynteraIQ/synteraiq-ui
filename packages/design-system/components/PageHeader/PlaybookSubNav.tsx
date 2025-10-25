'use client';

import { Button } from '../ui/Button/Button';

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
  queryParams?: URLSearchParams | null; // Optional: Pass from parent to preserve params
}

/**
 * PlaybookSubNav - Horizontal tab navigation for playbook pages
 * 
 * Linear-style navigation with clean tab switching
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
export function PlaybookSubNav({ playbook, tabs, baseHref, currentPath, onNavigate, queryParams }: PlaybookSubNavProps) {
  const isActive = (route: string) => {
    const fullRoute = `${baseHref}${route}`;
    return currentPath === fullRoute;
  };

  // Helper to preserve query parameters when navigating
  const navigateWithParams = (route: string) => {
    const fullRoute = `${baseHref}${route}`;
    
    // Preserve playbook_id and playbook_version from current URL
    const playbookId = queryParams?.get('playbook_id');
    const playbookVersion = queryParams?.get('playbook_version');
    
    if (playbookId) {
      const params = new URLSearchParams();
      params.set('playbook_id', playbookId);
      if (playbookVersion) {
        params.set('playbook_version', playbookVersion);
      }
      onNavigate(`${fullRoute}?${params.toString()}`);
    } else {
      onNavigate(fullRoute);
    }
  };

  return (
    <div className="border-b border-border/60 bg-background sticky top-0 z-20">
      <div className="px-6">
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide">
          {/* Tabs */}
          <div className="flex items-center gap-1.5">
            {tabs.map((tab) => {
              const active = isActive(tab.route);
              return (
                <Button
                  key={tab.id}
                  variant={active ? 'default' : 'ghost'}
                  size="sm"
                  className={`px-3.5 text-xs font-medium whitespace-nowrap transition-all ${
                    active 
                      ? 'shadow-sm' 
                      : 'hover:bg-accent/50 text-muted-foreground hover:text-foreground'
                  }`}
                  onClick={() => navigateWithParams(tab.route)}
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

// Set displayName for component detection
PlaybookSubNav.displayName = 'PlaybookSubNav';

