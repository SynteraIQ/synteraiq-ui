'use client';
import { cn } from '@synteraiq/design-system';
import {
  Button, isMobile,
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger
} from "@synteraiq/design-system";
import { Building2, Search, Plus } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { quickApiStatus } from '@/src/utils/api-utils';
import { useOrgAssistant } from '../../providers/OrgAssistantContext';
import { useAuth } from '@/src/providers/AuthContext';
import { SizeToggle } from '@/src/features/size-mode/ui/SizeModeToggler';

export function TopBar() {
  const { workspaces, selectedWorkspaceId, setWorkspace } = useOrgAssistant();
  const { user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  // Get account slug from pathname
  const accountSlug = pathname?.split('/')[1] || 'synteraiq';
  const accountName = accountSlug
    .split('-')
    .map((word: string) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

  // Determine current IQ context based on path
  const getCurrentIQ = () => {
    if (pathname?.includes('/finance/capex/proposal')) return 'Proposal IQ';
    if (pathname?.includes('/finance/capex/approvals')) return 'Approval IQ';
    if (pathname?.includes('/finance/capex/analytics')) return 'Analytics IQ';
    if (pathname?.includes('/finance/capex/roi')) return 'ROI IQ';
    if (pathname?.includes('/finance/capex')) return 'CapEx IQ';
    if (pathname?.includes('/finance/opex')) return 'OpEx IQ';
    if (pathname?.includes('/finance')) return 'Finance IQ';
    if (pathname?.includes('/hr')) return 'HR IQ';
    if (pathname?.includes('/compliance')) return 'Compliance IQ';
    if (pathname?.includes('/synteraiq')) return 'Intelligence Hub';
    if (pathname?.includes('/agents')) return 'CapEx IQ'; // Keep for backward compatibility
    // Get account slug from pathname or use default
    const accountSlug = pathname?.split('/')[1];
    return accountSlug?.toUpperCase() || 'PLATFORM';
  };

  // API Mode State
  const [isApiMode, setIsApiMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('api_mode');
      return stored ? stored === 'true' : true;
    }
    return true;
  });
  const [apiStatus, setApiStatus] = useState<'connected' | 'disconnected' | 'checking'>('checking');
  const [quickStatus, setQuickStatus] = useState<{ isConnected: boolean; responseTime: number } | null>(null);

  // Quick API status check
  useEffect(() => {
    const checkQuickStatus = async () => {
      if (isApiMode) {
        setApiStatus('checking');
        try {
          const status = await quickApiStatus();
          setQuickStatus(status);
          setApiStatus(status.isConnected ? 'connected' : 'disconnected');
        } catch (error) {
          setApiStatus('disconnected');
        }
      } else {
        setApiStatus('disconnected');
      }
    };
    checkQuickStatus();
  }, [isApiMode]);

  const handleApiModeToggle = () => {
    const newMode = !isApiMode;
    setIsApiMode(newMode);
    localStorage.setItem('api_mode', newMode.toString());
    // Optionally: trigger a global event or context update
  };

  // Get current workspace
  const currentWorkspace = workspaces.find(w => w.id === selectedWorkspaceId);



  return (
    <header className="flex items-center justify-between px-4 py-2 bg-background border-b border-border">
        {/* Left: Account Name + Workspace Switcher + Search + Create */}
        <div className="flex items-center gap-4">
          {/* Account Name */}
          <div className="text-sm font-semibold text-foreground">
            {accountName}
          </div>
          
          <div className="flex items-center gap-1">
          {/* Linear-style Workspace Switcher */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 px-2 text-sm font-medium hover:bg-muted"
              >
                <Building2 className="w-4 h-4 mr-2" />
                {currentWorkspace?.name || 'Select Workspace'}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-64">
              {/* Current User Info */}
              <div className="px-3 py-2 border-b border-border/60">
                <p className="text-sm font-medium text-muted-foreground">{user?.email || 'user@example.com'}</p>
              </div>
              
              {/* Workspaces */}
              {workspaces.map(workspace => (
                <DropdownMenuItem
                  key={workspace.id}
                  onClick={() => {
                    setWorkspace(workspace.id);
                    router.push(`/dashboard/${workspace.id}`);
                  }}
                  className="flex items-center gap-3 p-3"
                >
                  <Building2 className="w-4 h-4" />
                  <div className="flex-1">
                    <div className="font-medium">{workspace.name}</div>
                    {selectedWorkspaceId === workspace.id && (
                      <div className="text-xs text-muted-foreground">Current workspace</div>
                    )}
                  </div>
                </DropdownMenuItem>
              ))}
              
              <DropdownMenuSeparator />
              
              {/* Workspace Management */}
              <DropdownMenuItem onClick={() => router.push('/account/workspaces')}>
                <Plus className="w-4 h-4 mr-3" />
                <span>Create Workspace</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          
          {/* Search */}
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0 hover:bg-muted"
            title="Search"
          >
            <Search className="w-4 h-4" />
          </Button>
          
          {/* Create */}
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0 hover:bg-muted"
            title="Create"
          >
            <Plus className="w-4 h-4" />
          </Button>
          </div>
        </div>

        {/* Right: Empty for now - user menu moved to left nav */}
        <div className="flex items-center">
          {/* User menu is now in the left nav */}
        </div>
    </header>
  );
} 
