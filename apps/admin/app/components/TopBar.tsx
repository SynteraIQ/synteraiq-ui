'use client';
import { Bot, Building2, Menu, ChevronDown } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { quickApiStatus } from '../../lib/api-utils';
import { useOrgAssistant } from '../context/OrgAssistantContext';
import { useSidebar } from '../context/SidebarContext';
import { cn } from '@/lib/utils';
import { isMobile } from "@synteraiq/design-system";
import { Button, Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger } from '@synteraiq/design-system';

export function TopBar() {
  const { organizations, selectedOrgId, setOrg } = useOrgAssistant();
  const { toggleSidebar } = useSidebar();
  const [showOrgSwitcher, setShowOrgSwitcher] = useState(false);
  const [selectedAssistant, setSelectedAssistant] = useState('CapEx Assistant');
  const router = useRouter();

  const assistants = [
    { name: 'CapEx Assistant', icon: Bot },
    { name: 'OpEx Assistant', icon: Bot },
    { name: 'General Assistant', icon: Bot },
  ];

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
      <header className="flex items-center justify-between px-4 py-2 bg-background shadow-lg border-b border-border backdrop-blur-sm animate-slide-down relative z-50">
        {/* Left: Mobile menu button (visible only on mobile) */}
        <div className="flex items-center">
          <Button
            onClick={toggleSidebar}
            variant="ghost"
            size="sm"
            className="sm:hidden h-10 w-10"
          >
            <Menu className="w-5 h-5" />
          </Button>
          <div className="hidden sm:block flex-1"></div>
        </div>

        {/* Center: Assistant Selector */}
        <div className={cn("flex items-center justify-center animate-bounce-in px-2", isMobile() ? "" : "ml-auto")}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-primary/10 to-primary/20 hover:from-primary/20 hover:to-primary/30 rounded-lg border border-primary/30 shadow-sm hover:shadow-md transition-all duration-300"
              >
                <div className="w-5 h-5 bg-gradient-to-br from-primary to-primary rounded-full flex items-center justify-center shadow-sm">
                  <Bot className="w-2.5 h-2.5 text-primary-foreground" />
                </div>
                <span className="font-semibold text-sm text-foreground">{selectedAssistant}</span>
                <ChevronDown className="w-3 h-3 text-muted-foreground" />
                <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="center" className="min-w-[200px]">
              {assistants.map((assistant) => (
                <DropdownMenuItem
                  key={assistant.name}
                  className="cursor-pointer"
                  onClick={() => setSelectedAssistant(assistant.name)}
                >
                  <div className="flex items-center gap-2 w-full">
                    <div className="w-4 h-4 bg-gradient-to-br from-primary to-primary rounded-full flex items-center justify-center">
                      <assistant.icon className="w-2 h-2 text-primary-foreground" />
                    </div>
                    <span className="flex-1">{assistant.name}</span>
                    {selectedAssistant === assistant.name && (
                      <div className="w-2 h-2 bg-primary rounded-full"></div>
                    )}
                  </div>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Right: User name, API mode, and switcher buttons */}
        <div className="flex items-center gap-2 animate-fade-in" style={{animationDelay: '0.3s'}}>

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