'use client';

import { usePathname } from 'next/navigation';
import { useSlug } from '@/src/shared/providers/SlugContext';
import { useMemo } from 'react';
import { Button, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@synteraiq/design-system';
import { useWorkspaces } from '@/src/features/shared/workspace/hooks/useWorkspaces';
import { ChevronDown, Lock } from 'lucide-react';

export function WorkspaceSwitcher() {
  const pathname = usePathname();
  const { data: workspacesData } = useWorkspaces();
  const workspaces = workspacesData?.items || [];
  const slugContext = useSlug();

  // Extract slug from context or pathname
  const slug = useMemo(() => {
    if (slugContext?.slug) return slugContext.slug;
    
    // Fallback: extract from pathname
    if (!pathname) return null;
    const segments = pathname.split('/').filter(Boolean);
    return segments[0] || null;
  }, [slugContext, pathname]);

  // Get account name from pathname
  const accountName = pathname?.split('/')[1] || slug || 'synteraiq';
  const accountDisplayName = accountName
    .split('-')
    .map((word: string) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');


  // Phase 1: Show workspace list but disable navigation (preview of Phase 2)
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="h-9 px-2.5 justify-between text-sm font-semibold hover:bg-muted/60 transition-all border border-transparent hover:border-border/40"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-purple-500/20 to-indigo-600/15 flex items-center justify-center text-purple-600 font-bold text-sm shadow-sm">
              {accountDisplayName.charAt(0)}
            </div>
            <div className="flex flex-col items-start">
              <span className="text-foreground text-sm font-semibold leading-tight">{accountDisplayName}</span>
              <span className="text-[10px] text-purple-600/70 font-medium leading-tight uppercase tracking-wide">Account</span>
            </div>
          </div>
          <ChevronDown className="w-3.5 h-3.5 opacity-50" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-64">
        {/* Account Level (Current) */}
        <DropdownMenuItem
          className="flex items-center gap-2.5 p-3 bg-muted/50"
          disabled
        >
          <div className="w-6 h-6 rounded-md bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">
            {accountDisplayName.charAt(0)}
          </div>
          <div className="flex-1">
            <div className="font-medium">{accountDisplayName}</div>
            <div className="text-xs text-muted-foreground">Current (Account Level)</div>
          </div>
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        {/* Workspaces List - Disabled with lock icon */}
        {workspaces.map((workspace: any) => (
          <DropdownMenuItem
            key={workspace.id}
            disabled
            className="flex items-center gap-2.5 p-3 opacity-50 cursor-not-allowed"
          >
            <div className="w-6 h-6 rounded-md bg-blue-500/10 flex items-center justify-center text-blue-600 font-bold text-xs">
              {workspace.name.charAt(0)}
            </div>
            <div className="flex-1">
              <div className="font-medium">{workspace.name}</div>
            </div>
            <Lock className="w-3 h-3 text-muted-foreground" />
          </DropdownMenuItem>
        ))}

        <DropdownMenuSeparator />

        {/* Phase 2 Notice */}
        <div className="p-3 text-xs text-muted-foreground text-center">
          <Lock className="w-3 h-3 inline-block mr-1" />
          Workspace switching coming in Phase 2
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
