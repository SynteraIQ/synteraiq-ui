'use client';
import { cn } from '@synteraiq/design-system';
import {
  Button, Dialog,
  DialogContent, DialogDescription, DialogHeader,
  DialogTitle, isMobile,
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger
} from "@synteraiq/design-system";
import { Building2, Sparkles, LogOut, User } from 'lucide-react';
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

      <header className="flex items-center justify-between px-4 py-1 bg-background shadow-lg border-b border-border backdrop-blur-sm animate-slide-down relative z-50">
        {/* Left: Spacer */}
        <div className="flex items-center">
          <div className="flex-1"></div>
        </div>

        {/* Center: Current IQ Context */}
        <div className={cn("flex items-center justify-center animate-bounce-in px-2", isMobile() ? "" : "ml-auto")}>


          <Button
            variant="ghost"
            className="flex items-center gap-2 px-2 py-1 hover:bg-muted rounded-lg transition-all h-8"
            onClick={() => router.push('/synteraiq')}
          >
            {pathname?.split('/')[1]?.toLowerCase() === 'gmrgroup' ? (
              <img
                src="/GMRLogo.png"
                alt="GMR Logo"
                className="h-4 w-auto"
              />
            ) : (
              <Sparkles className="w-3.5 h-3.5 text-primary" />
            )}
            <span className="font-medium text-xs text-foreground">{getCurrentIQ()}</span>
          </Button>
        </div>

        {/* Right: User name, API mode, and switcher buttons */}
        <div className="flex items-center gap-2 animate-fade-in" style={{ animationDelay: '0.3s' }}>

          <SizeToggle />

          {/* Unified Top-Level Switcher (Workspace + Account) */}
          <Button
            onClick={() => setShowOrgSwitcher(true)}
            variant="outline"
            size="sm"
            className="text-xs"
          >
            <Building2 className="w-3 h-3 mr-1" />
            {currentWorkspace?.name || 'Select Workspace'}
          </Button>

          {/* User Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-8 px-2" disabled={isLoggingOut}>
                <User className="w-4 h-4 mr-1" />
                <span className="text-xs hidden sm:inline">
                  {user ? `${user.first_name} ${user.last_name}` : 'User'}
                </span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem disabled className="text-xs text-muted-foreground">
                {user?.email}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="cursor-pointer text-destructive focus:text-destructive"
                onClick={handleLogout}
                disabled={isLoggingOut}
              >
                {isLoggingOut ? (
                  <>
                    <div className="w-4 h-4 mr-2 animate-spin rounded-full border-2 border-destructive border-t-transparent" />
                    <span>Logging out...</span>
                  </>
                ) : (
                  <>
                    <LogOut className="w-4 h-4 mr-2" />
                    <span>Log out</span>
                  </>
                )}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

        </div>
      </header>

      {/* Unified Switcher Modal */}
      <Dialog open={showOrgSwitcher} onOpenChange={setShowOrgSwitcher}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Switch Workspace</DialogTitle>
            <DialogDescription>
              Select a workspace or manage your account:
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            {/* Current User Info */}
            <div className="px-3 py-2 bg-muted/30 rounded-md">
              <p className="text-sm font-medium">{user?.email || 'user@example.com'}</p>
            </div>
            
            {/* Workspaces Section */}
            <div className="space-y-2">
              <h4 className="text-sm font-semibold text-muted-foreground">Workspaces</h4>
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
            
            {/* Account Section */}
            <div className="space-y-2">
              <h4 className="text-sm font-semibold text-muted-foreground">Account</h4>
              <Button
                variant="outline"
                className="w-full justify-start h-auto p-4"
                onClick={() => {
                  setShowOrgSwitcher(false);
                  router.push('/account');
                }}
              >
                <div className="flex items-center gap-3">
                  <Building2 className="w-6 h-6" />
                  <div className="text-left">
                    <div className="font-semibold">Account Settings</div>
                    <div className="text-sm opacity-70">Manage workspaces and settings</div>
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
