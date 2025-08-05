'use client';
import { Bot, Building2, ChevronDown, LogOut, UserCog, Menu } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { quickApiStatus } from '../../lib/api-utils';
import { useOrgAssistant } from '../context/OrgAssistantContext';
import { useSidebar } from '../context/SidebarContext';
import { cn } from '@/lib/utils';
import { isMobile } from "@synteraiq/design-system";



export function TopBar() {
  const { user, account, organizations, selectedOrgId, selectedAssistantId, setOrg, setAssistant, assistants } = useOrgAssistant();
  const { toggleSidebar } = useSidebar();
  const [showOrgSwitcher, setShowOrgSwitcher] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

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

  // Get current organization and assistant names
  const currentOrg = organizations.find(o => o.id === selectedOrgId);
  const currentAssistant = assistants.find(a => a.id === selectedAssistantId);

  // Check if there are multiple options for each level
  const hasMultipleOrgs = organizations.length > 1;

  // Sign out handler
  function handleSignOut() {
    localStorage.removeItem('token');
    sessionStorage.removeItem('token');
    // Optionally: await fetch('/api/logout', { method: 'POST' });
    router.replace('/auth/signin');
  }

  // Close user menu on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setShowUserMenu(false);
      }
    }
    if (showUserMenu) {
      document.addEventListener('mousedown', handleClick);
    } else {
      document.removeEventListener('mousedown', handleClick);
    }
    return () => document.removeEventListener('mousedown', handleClick);
  }, [showUserMenu]);

  // Helper for avatar initial
  const getInitial = (name: string) => name?.[0]?.toUpperCase() || '?';


  return (
    <>
      <header className="flex items-center justify-between px-4 py-2 bg-white shadow-lg border-b border-gray-200 backdrop-blur-sm animate-slide-down relative z-50">
        {/* Left: Mobile menu button (visible only on mobile) */}
        <div className="flex items-center">
          <button
            onClick={toggleSidebar}
            className="sm:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <Menu className="w-5 h-5 text-gray-600" />
          </button>
          <div className="hidden sm:block flex-1"></div>
        </div>

        {/* Center: Assistant Name */}
        <div className={cn("flex items-center justify-center animate-bounce-in px-2", isMobile() ? "" : "ml-auto")}>
          <div className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-50 to-purple-100 rounded-full border border-purple-200 shadow-sm hover:shadow-md transition-all duration-300 hover:scale-105">
            <div className="w-5 h-5 bg-gradient-to-br from-purple-500 to-purple-600 rounded-full flex items-center justify-center shadow-sm animate-float">
              <Bot className="w-2.5 h-2.5 text-white" />
            </div>
            <span className="font-semibold text-sm text-purple-900">CapEx Assistant</span>
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
          </div>
        </div>

        {/* Right: User name, API mode, and switcher buttons */}
        <div className="flex items-center gap-2 animate-fade-in" style={{animationDelay: '0.3s'}}>

          {/* Organization Switcher - Only show if multiple orgs */}
          {hasMultipleOrgs && (
            <button
              onClick={() => setShowOrgSwitcher(true)}
              className="flex items-center gap-1 px-3 py-2 text-xs font-medium text-blue-700 bg-gradient-to-r from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200 rounded-lg border border-blue-200 shadow-sm hover:shadow-md transition-all duration-300 hover:scale-105"
            >
              <Building2 className="w-3 h-3" />
              {currentOrg?.name || 'Switch Org'}
            </button>
          )}

          {/* User dropdown trigger */}
          <div className="relative" ref={userMenuRef}>
            <button
              onClick={() => setShowUserMenu(v => !v)}
              className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-gray-50 to-gray-100 hover:from-gray-100 hover:to-gray-200 rounded-lg border border-gray-200 text-gray-900 font-medium shadow-sm hover:shadow-md transition-all duration-300 hover:scale-105"
            >
              <span className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-xs font-semibold text-white shadow-sm">
                {getInitial(user.name)}
              </span>
              <span className="hidden sm:block max-w-[100px] truncate text-sm">{user.name}</span>
              <ChevronDown className={`w-3 h-3 text-gray-500 transition-transform duration-300 ${showUserMenu ? 'rotate-180' : ''}`} />
            </button>

            {/* Dropdown menu */}
            {showUserMenu && (
              <div className="fixed right-4 top-full w-56 bg-white rounded-xl shadow-xl border border-gray-200 z-[9999] animate-slide-down backdrop-blur-sm">
                <div className="flex items-center gap-2 px-3 py-2 border-b border-gray-200">
                  <span className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center text-xs font-semibold text-blue-700">
                    {getInitial(user.name)}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm text-gray-900 truncate">{user.name}</div>
                    <div className="text-xs text-gray-600 truncate">{user.email}</div>
                  </div>
                </div>
                <button className="flex items-center gap-2 w-full px-3 py-2 hover:bg-gradient-to-r hover:from-gray-50 hover:to-gray-100 transition-all duration-200 text-left text-sm rounded-lg mx-1">
                  <UserCog className="w-3 h-3 text-gray-500" />
                  <span className="font-medium text-gray-900">Account settings</span>
                </button>
                <div className="border-t border-gray-200 my-1" />
                <button className="flex items-center gap-2 w-full px-3 py-2 hover:bg-gradient-to-r hover:from-red-50 hover:to-red-100 hover:text-red-700 transition-all duration-200 text-left text-sm rounded-lg mx-1 group" onClick={handleSignOut}>
                  <LogOut className="w-3 h-3 text-gray-500 group-hover:text-red-600 transition-colors duration-200" />
                  <span className="font-medium text-gray-900 group-hover:text-red-700 transition-colors duration-200">Sign out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Organization Switcher Modal */}
      {showOrgSwitcher && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-background rounded-lg p-6 max-w-2xl w-full border border-border">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-foreground">Switch Organization</h2>
              <button
                onClick={() => setShowOrgSwitcher(false)}
                className="text-muted-foreground hover:text-foreground text-2xl font-bold"
              >
                ×
              </button>
            </div>
            <div className="space-y-4">
              <p className="text-muted-foreground mb-6">Select an organization to switch to:</p>
              {organizations.map(org => (
                <button
                  key={org.id}
                  onClick={() => {
                    setOrg(org.id);
                    setShowOrgSwitcher(false);
                    // Navigate to the organization's dashboard
                    router.push(`/dashboard/${org.id}`);
                  }}
                  className={`w-full p-4 border-2 rounded-lg text-left transition-all hover:shadow-md ${selectedOrgId === org.id
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-950'
                    : 'border-border bg-background hover:border-border/80'
                    }`}
                >
                  <div className="flex items-center gap-3">
                    <Building2 className={`w-6 h-6 ${selectedOrgId === org.id ? 'text-blue-500' : 'text-muted-foreground'
                      }`} />
                    <div>
                      <div className={`font-semibold ${selectedOrgId === org.id ? 'text-blue-900 dark:text-blue-100' : 'text-foreground'
                        }`}>
                        {org.name}
                      </div>
                      {selectedOrgId === org.id && (
                        <div className="text-sm text-blue-600 dark:text-blue-400">Currently selected</div>
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
} 