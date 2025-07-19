'use client';
import { useOrgAssistant } from '../context/OrgAssistantContext';
import { ChevronDown, Settings, Building2, Sparkles, LogOut, Monitor, ChevronRight, UserCog, Sun, Moon, Check, ChevronLeft, Bot, Users, Plus, MapPin, Home, ArrowRight, Wifi, WifiOff } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { AssistantCards } from './AssistantCards';
import { useTheme } from 'next-themes';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@ui/card';
import { Button } from '@ui/button';
import { quickApiStatus } from '../../lib/api-utils';


const THEME_OPTIONS = [
  { key: 'system', label: 'System', icon: <Settings className="w-5 h-5" /> },
  { key: 'light', label: 'Light', icon: <Sun className="w-5 h-5" /> },
  { key: 'dark', label: 'Dark', icon: <Moon className="w-5 h-5" /> },
];

export function TopBar() {
  const { user, account, organizations, selectedOrgId, selectedAssistantId, setOrg, setAssistant, assistants } = useOrgAssistant();
  const [showOrgSwitcher, setShowOrgSwitcher] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showThemeMenu, setShowThemeMenu] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const { theme, setTheme, resolvedTheme } = useTheme();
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
  const [quickStatus, setQuickStatus] = useState<{isConnected: boolean; responseTime: number} | null>(null);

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
        setShowThemeMenu(false);
      }
    }
    if (showUserMenu || showThemeMenu) {
      document.addEventListener('mousedown', handleClick);
    } else {
      document.removeEventListener('mousedown', handleClick);
    }
    return () => document.removeEventListener('mousedown', handleClick);
  }, [showUserMenu, showThemeMenu]);

  // Helper for avatar initial
  const getInitial = (name: string) => name?.[0]?.toUpperCase() || '?';

  // Determine selected theme for menu highlight
  const currentTheme = theme === 'system' ? 'system' : resolvedTheme;

  return (
    <>
      <header className="flex items-center justify-between px-4 py-2 bg-white shadow-sm border-b border-gray-200">
        {/* Brand icon and name */}
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-blue-600 rounded-lg flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="text-xs text-gray-600">Account:</div>
            <div className="font-medium text-sm text-gray-900">{account ? `${account.name}` : 'Assistant'}</div>
          </div>
        </div>

        {/* Center: Assistant Name */}
        <div className="flex-1 flex items-center justify-center">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 bg-purple-100 rounded-full flex items-center justify-center">
              <Bot className="w-2.5 h-2.5 text-purple-600" />
            </div>
            <span className="font-medium text-sm text-gray-900">{currentAssistant?.name || 'Assistant'}</span>
          </div>
        </div>

        {/* Right: User name, API mode, and switcher buttons */}
        <div className="flex items-center gap-2">
          {/* API Mode Toggle */}
          <div className="flex items-center gap-1 bg-gray-50 rounded-md px-2 py-1 border">
            <span className="text-xs text-gray-600">API:</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleApiModeToggle}
              className={`h-5 px-1.5 text-xs font-medium ${
                isApiMode ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-600'
              }`}
            >
              {isApiMode ? (
                <>
                  <Wifi className="w-2.5 h-2.5 mr-1" />
                  ON
                </>
              ) : (
                <>
                  <WifiOff className="w-2.5 h-2.5 mr-1" />
                  OFF
                </>
              )}
            </Button>
            {isApiMode && (
              <div className="flex items-center gap-1">
                <div className={`w-1.5 h-1.5 rounded-full ${
                  apiStatus === 'connected' ? 'bg-green-500' : 
                  apiStatus === 'checking' ? 'bg-yellow-500' : 'bg-red-500'
                }`}></div>
                <span className="text-xs text-gray-500">
                  {apiStatus === 'connected' ? 'Connected' : 
                   apiStatus === 'checking' ? 'Checking...' : 'Disconnected'}
                </span>
              </div>
            )}
          </div>

          {/* Organization Switcher - Only show if multiple orgs */}
          {hasMultipleOrgs && (
            <button
              onClick={() => setShowOrgSwitcher(true)}
              className="flex items-center gap-1 px-2 py-1 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-md border border-blue-200 transition"
            >
              <Building2 className="w-3 h-3" />
              {currentOrg?.name || 'Switch Org'}
            </button>
          )}

          {/* User dropdown trigger */}
          <div className="relative" ref={userMenuRef}>
            <button
              onClick={() => { 
                setShowUserMenu(v => !v); 
                setShowThemeMenu(false); 
              }}
              className="flex items-center gap-1 px-2 py-1 bg-gray-50 hover:bg-gray-100 rounded-md border border-gray-200 text-gray-900 font-medium transition"
            >
              <span className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center text-xs font-semibold text-blue-700">
                {getInitial(user.name)}
              </span>
              <span className="hidden sm:block max-w-[100px] truncate text-xs">{user.name}</span>
              <ChevronDown className="w-3 h-3 text-gray-500" />
            </button>
            
            {/* Dropdown menu */}
            {showUserMenu && !showThemeMenu && (
              <div className="absolute right-0 top-full mt-1 w-56 bg-white rounded-md shadow-sm border border-gray-200 z-50">
                <div className="flex items-center gap-2 px-3 py-2 border-b border-gray-200">
                  <span className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center text-xs font-semibold text-blue-700">
                    {getInitial(user.name)}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm text-gray-900 truncate">{user.name}</div>
                    <div className="text-xs text-gray-600 truncate">{user.email}</div>
                  </div>
                </div>
                <button className="flex items-center gap-2 w-full px-3 py-2 hover:bg-gray-50 transition text-left text-sm">
                  <UserCog className="w-3 h-3 text-gray-500" />
                  <span className="font-medium text-gray-900">Account settings</span>
                </button>
                <button
                  className="flex items-center gap-2 w-full px-3 py-2 hover:bg-gray-50 transition text-left text-sm"
                  onClick={() => setShowThemeMenu(true)}
                >
                  <Monitor className="w-3 h-3 text-gray-500" />
                  <span className="font-medium text-gray-900 flex-1">Theme</span>
                  <ChevronRight className="w-3 h-3 text-gray-500" />
                </button>
                <div className="border-t border-gray-200 my-1" />
                <button className="flex items-center gap-2 w-full px-3 py-2 hover:bg-gray-50 transition text-left text-sm" onClick={handleSignOut}>
                  <LogOut className="w-3 h-3 text-gray-500" />
                  <span className="font-medium text-gray-900">Sign out</span>
                </button>
              </div>
            )}
            {/* Theme submenu */}
            {showThemeMenu && (
              <div className="absolute right-0 top-full mt-1 w-56 bg-white rounded-md shadow-sm border border-gray-200 z-50">
                <button
                  className="flex items-center gap-2 w-full px-3 py-2 hover:bg-gray-50 transition text-left text-sm"
                  onClick={() => setShowThemeMenu(false)}
                >
                  <ChevronLeft className="w-3 h-3 text-gray-500" />
                  <span className="font-medium text-gray-900">Back</span>
                </button>
                {THEME_OPTIONS.map(opt => (
                  <button
                    key={opt.key}
                    className={`flex items-center gap-2 w-full px-3 py-2 text-left text-sm transition ${
                      currentTheme === opt.key ? 'bg-blue-50 text-blue-700' : 'hover:bg-gray-50 text-gray-900'
                    }`}
                    onClick={() => setTheme(opt.key)}
                  >
                    <span className="w-3 h-3">{opt.icon}</span>
                    <span className="flex-1 font-medium">{opt.label}</span>
                    {currentTheme === opt.key && <Check className="w-3 h-3 text-blue-600" />}
                  </button>
                ))}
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
                  className={`w-full p-4 border-2 rounded-lg text-left transition-all hover:shadow-md ${
                    selectedOrgId === org.id
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-950'
                      : 'border-border bg-background hover:border-border/80'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Building2 className={`w-6 h-6 ${
                      selectedOrgId === org.id ? 'text-blue-500' : 'text-muted-foreground'
                    }`} />
                    <div>
                      <div className={`font-semibold ${
                        selectedOrgId === org.id ? 'text-blue-900 dark:text-blue-100' : 'text-foreground'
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