'use client';
import { cn } from '@synteraiq/design-system';
import {
  Button, Dialog,
  DialogContent, DialogDescription, DialogHeader,
  DialogTitle, isMobile,
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger
} from "@synteraiq/design-system";
import { Building2, Sparkles, LogOut, User, Search, Plus } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { quickApiStatus } from '@/src/utils/api-utils';
import { useOrgAssistant } from '../../providers/OrgAssistantContext';
import { useAuth } from '@/src/providers/AuthContext';
import { SizeToggle } from '@/src/features/size-mode/ui/SizeModeToggler';

export function TopBar() {
  const { workspaces, selectedWorkspaceId, setWorkspace } = useOrgAssistant();
  const { user, logout, isAzureAuthenticated, isBackendAuthenticated } = useAuth();
  const [showOrgSwitcher, setShowOrgSwitcher] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      console.log('[TopBar] Starting logout...', { 
        isAzureAuthenticated, 
        isBackendAuthenticated,
        user: user?.email 
      });
      sessionStorage.setItem('backend_auth_required', 'false');
      
      await logout();
      // logout() handles its own redirect to sign-in page
      // Keep loading state active until redirect completes
      
    } catch (error) {
      console.error('[TopBar] Logout error:', error);
      
      // Fallback: redirect to signin page
      router.push('/auth/signin?message=Logout failed. Please try again.');
      setIsLoggingOut(false);
    }
    // Note: Don't set isLoggingOut to false in finally block
    // Keep it true until the page redirects to maintain loading state
  };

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
    <>
      {/* Full-page logout loading overlay */}
      {isLoggingOut && (
        <div className="fixed inset-0 z-50 bg-white/80 backdrop-blur-sm flex items-center justify-center">
          <div className="flex flex-col items-center gap-4 p-8 bg-white">
            <div className="w-8 h-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            <div className="text-center">
              <p className="text-lg font-medium text-gray-900">Signing out...</p>
              <p className="text-sm text-gray-600 mt-1">Redirecting to sign-in page</p>
            </div>
          </div>
        </div>
      )}

      <header className="flex items-center justify-between px-4 py-2 bg-background border-b border-border">
        {/* Left: Workspace Switcher + Search + Create */}
        <div className="flex items-center gap-1">
          {/* Workspace Switcher */}
          <Button
            onClick={() => setShowOrgSwitcher(true)}
            variant="ghost"
            size="sm"
            className="h-8 px-2 text-sm font-medium hover:bg-muted"
          >
            <Building2 className="w-4 h-4 mr-2" />
            {currentWorkspace?.name || 'Select Workspace'}
          </Button>
          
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

        {/* Right: User Menu */}
        <div className="flex items-center">

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-8 px-2" disabled={isLoggingOut}>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
                    <User className="w-3 h-3 text-primary" />
                  </div>
                  <span className="text-sm font-medium text-foreground">
                    {user?.first_name || 'User'}
                  </span>
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuItem onClick={() => router.push('/profile')}>
                <User className="mr-2 h-4 w-4" />
                <span>Profile</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout} disabled={isLoggingOut}>
                <LogOut className="mr-2 h-4 w-4" />
                <span>{isLoggingOut ? 'Signing out...' : 'Sign out'}</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

        </div>
      </header>

      {/* Workspace Switcher Modal */}
      <Dialog open={showOrgSwitcher} onOpenChange={setShowOrgSwitcher}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Switch Workspace</DialogTitle>
            <DialogDescription>
              Select a workspace to switch to:
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            {/* Current User Info */}
            <div className="px-3 py-2 bg-muted/30 rounded-md">
              <p className="text-sm font-medium">{user?.email || 'user@example.com'}</p>
            </div>
            
            {/* Workspaces Section */}
            <div className="space-y-2">
              {workspaces.map(workspace => (
                <Button
                  key={workspace.id}
                  onClick={() => {
                    setWorkspace(workspace.id);
                    setShowOrgSwitcher(false);
                    router.push(`/dashboard/${workspace.id}`);
                  }}
                  variant={selectedWorkspaceId === workspace.id ? "default" : "outline"}
                  className="w-full justify-start h-auto p-4"
                >
                  <div className="flex items-center gap-3">
                    <Building2 className="w-6 h-6" />
                    <div className="text-left">
                      <div className="font-semibold">
                        {workspace.name}
                      </div>
                      {selectedWorkspaceId === workspace.id && (
                        <div className="text-sm opacity-70">Currently selected</div>
                      )}
                    </div>
                  </div>
                </Button>
              ))}
            </div>
            
            {/* Create Workspace Option */}
            <div className="space-y-2">
              <Button
                variant="outline"
                className="w-full justify-start h-auto p-4"
                onClick={() => {
                  setShowOrgSwitcher(false);
                  router.push('/account/workspaces');
                }}
              >
                <div className="flex items-center gap-3">
                  <Plus className="w-6 h-6" />
                  <div className="text-left">
                    <div className="font-semibold">Create Workspace</div>
                    <div className="text-sm opacity-70">Add a new workspace</div>
                  </div>
                </div>
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
} 
