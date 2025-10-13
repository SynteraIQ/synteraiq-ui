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
import { useAccountBranding } from '@/src/hooks/useAccountBranding';

export function TopBar() {
  const { organizations, selectedOrgId, setOrg } = useOrgAssistant();
  const { user, logout, isAzureAuthenticated, isBackendAuthenticated } = useAuth();
  const [showOrgSwitcher, setShowOrgSwitcher] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  
  // Account branding (Phase 1 White-Labeling)
  const { branding } = useAccountBranding();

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

  // Get current organization
  const currentOrg = organizations.find(o => o.id === selectedOrgId);

  // Check if there are multiple options for each level
  const hasMultipleOrgs = organizations.length > 1;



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
            onClick={() => {
              const accountSlug = user?.account_slug || 'synteraiq';
              router.push(`/${accountSlug}/account`);
            }}
          >
            {branding.branding.logo_url ? (
              <img
                src={branding.branding.logo_url}
                alt={`${branding.branding.company_name || 'Company'} Logo`}
                className="h-4 w-auto"
              />
            ) : (
              <Sparkles className="w-3.5 h-3.5 text-primary" />
            )}
            <span className="font-medium text-xs text-foreground">
              {branding.branding.company_name || getCurrentIQ()}
            </span>
          </Button>
        </div>

        {/* Right: User name, API mode, and switcher buttons */}
        <div className="flex items-center gap-2 animate-fade-in" style={{ animationDelay: '0.3s' }}>

          <SizeToggle />

          {/* Organization Switcher - Only show if multiple orgs */}
          {hasMultipleOrgs && (
            <Button
              onClick={() => setShowOrgSwitcher(true)}
              variant="outline"
              size="sm"
              className="text-xs"
            >
              <Building2 className="w-3 h-3 mr-1" />
              {currentOrg?.name || 'Switch Org'}
            </Button>
          )}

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

      {/* Organization Switcher Modal */}
      <Dialog open={showOrgSwitcher} onOpenChange={setShowOrgSwitcher}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Switch Organization</DialogTitle>
            <DialogDescription>
              Select an organization to switch to:
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            {organizations.map(org => (
              <Button
                key={org.id}
                onClick={() => {
                  setOrg(org.id);
                  setShowOrgSwitcher(false);
                  router.push(`/dashboard/${org.id}`);
                }}
                variant={selectedOrgId === org.id ? "default" : "outline"}
                className="w-full justify-start h-auto p-4"
              >
                <div className="flex items-center gap-3">
                  <Building2 className="w-6 h-6" />
                  <div className="text-left">
                    <div className="font-semibold">
                      {org.name}
                    </div>
                    {selectedOrgId === org.id && (
                      <div className="text-sm opacity-70">Currently selected</div>
                    )}
                  </div>
                </div>
              </Button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
} 
