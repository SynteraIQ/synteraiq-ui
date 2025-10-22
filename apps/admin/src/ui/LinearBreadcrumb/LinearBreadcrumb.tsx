'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useSlug } from '@/src/providers/SlugContext';
import { ChevronRight, Home, Building2, Users, Shield, FileText, BarChart3, Settings, LayoutDashboard, Network } from 'lucide-react';
import { Button } from '@synteraiq/design-system';
import { useMemo } from 'react';

interface BreadcrumbItem {
  label: string;
  href?: string;
  icon?: React.ReactNode;
  isActive?: boolean;
}

export function LinearBreadcrumb() {
  const pathname = usePathname();
  const router = useRouter();
  const slugContext = useSlug();
  
  // Extract slug from context or pathname
  const slug = useMemo(() => {
    if (slugContext?.slug) return slugContext.slug;
    
    // Fallback: extract from pathname
    if (!pathname) return null;
    const segments = pathname.split('/').filter(Boolean);
    return segments[0] || null;
  }, [slugContext, pathname]);

  const breadcrumbs = useMemo(() => {
    if (!pathname || !slug) return [];

    const segments = pathname.split('/').filter(Boolean);
    const items: BreadcrumbItem[] = [];

    // Always start with the account (no icon - it's in the workspace switcher)
    const accountName = slug.split('-').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
    
    items.push({
      label: accountName,
      href: `/${slug}/account`
    });

    // Parse the rest of the path
    let currentPath = `/${slug}`;
    let skipNext = false;
    
    for (let i = 1; i < segments.length; i++) {
      if (skipNext) {
        skipNext = false;
        continue;
      }
      
      const segment = segments[i];
      currentPath += `/${segment}`;
      
      // Skip the slug segment (already handled)
      if (i === 1 && segment === slug) continue;
      
      let label = segment;
      let icon: React.ReactNode | undefined;
      
      // Map segments to friendly names and icons
      switch (segment) {
        case 'account':
          label = 'Dashboard';
          icon = <LayoutDashboard className="w-3.5 h-3.5" />;
          break;
        case 'workspaces':
          label = 'Workspaces';
          icon = <Building2 className="w-3.5 h-3.5" />;
          break;
        case 'users':
          label = 'Users';
          icon = <Users className="w-3.5 h-3.5" />;
          break;
        case 'roles':
          label = 'Roles';
          icon = <Shield className="w-3.5 h-3.5" />;
          break;
        case 'departments':
          label = 'Departments';
          icon = <Network className="w-3.5 h-3.5" />;
          break;
        case 'audit':
          label = 'Audit';
          icon = <FileText className="w-3.5 h-3.5" />;
          break;
        case 'finance':
          label = 'Finance';
          icon = <BarChart3 className="w-3.5 h-3.5" />;
          break;
        case 'capex':
          label = 'CapEx';
          icon = <BarChart3 className="w-3.5 h-3.5" />;
          break;
        case 'proposals':
          label = 'Proposals';
          break;
        case 'approvals':
          label = 'Approvals';
          break;
        case 'projects':
          label = 'Projects';
          break;
        case 'analytics':
          label = 'Analytics';
          break;
        case 'settings':
          label = 'Settings';
          icon = <Settings className="w-3.5 h-3.5" />;
          break;
        default:
          // For workspace slugs or other dynamic segments
          if (i >= 2 && segments[i-1] === 'workspaces') {
            // This is a workspace slug
            label = segment.split('-').map(word => 
              word.charAt(0).toUpperCase() + word.slice(1)
            ).join(' ');
            icon = <Building2 className="w-3.5 h-3.5" />;
          } else {
            // Capitalize other segments
            label = segment.charAt(0).toUpperCase() + segment.slice(1);
          }
      }

      const isActive = i === segments.length - 1;
      
      items.push({
        label,
        href: isActive ? undefined : currentPath,
        icon,
        isActive
      });
    }

    return items;
  }, [pathname, slug]);

  if (breadcrumbs.length <= 1) {
    return null; // Don't show breadcrumbs for root pages
  }

  return (
    <nav className="flex items-center space-x-0.5 text-sm" aria-label="Breadcrumb">
      {breadcrumbs.map((item, index) => (
        <div key={index} className="flex items-center space-x-0.5">
          {index > 0 && (
            <ChevronRight className="w-3 h-3 text-muted-foreground/40 mx-1" />
          )}
          
          {item.href ? (
            <Button
              variant="ghost"
              size="sm"
              className="h-7 px-2.5 text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors duration-150"
              onClick={() => router.push(item.href!)}
            >
              {item.icon && <span className="mr-1.5 opacity-70">{item.icon}</span>}
              {item.label}
            </Button>
          ) : (
            <div className="flex items-center h-7 px-2.5 text-xs font-semibold text-foreground">
              {item.icon && <span className="mr-1.5 opacity-80">{item.icon}</span>}
              {item.label}
            </div>
          )}
        </div>
      ))}
    </nav>
  );
}
