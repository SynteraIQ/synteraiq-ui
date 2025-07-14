'use client';
import { useOrgAssistant } from '../context/OrgAssistantContext';
import { ChevronDown, Settings, Building2, Sparkles, LogOut, Monitor, ChevronRight, UserCog, Sun, Moon, Check, ChevronLeft } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { AssistantCards } from './AssistantCards';
import { useTheme } from 'next-themes';
import { useRouter } from 'next/navigation';

const THEME_OPTIONS = [
  { key: 'system', label: 'System', icon: <Settings className="w-5 h-5" /> },
  { key: 'light', label: 'Light', icon: <Sun className="w-5 h-5" /> },
  { key: 'dark', label: 'Dark', icon: <Moon className="w-5 h-5" /> },
];

export function TopBar() {
  const { user, account, organizations, selectedOrgId, setOrg } = useOrgAssistant();
  const [showSwitcher, setShowSwitcher] = useState(false);
  const [showOrgSwitcher, setShowOrgSwitcher] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showThemeMenu, setShowThemeMenu] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const { theme, setTheme, resolvedTheme } = useTheme();
  const router = useRouter();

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
      <header className="relative flex items-center justify-between px-8 py-3 bg-background/70 backdrop-blur-md shadow-lg rounded-2xl mx-4 mt-6 border border-border/70 z-50">
        {/* Brand icon and name */}
        <div className="flex items-center gap-2">
          <span className="bg-gradient-to-tr from-blue-500 via-purple-500 to-pink-400 rounded-full p-1.5 shadow-md">
            <Sparkles className="w-5 h-5 text-white" />
          </span>
          <span className="text-lg font-extrabold tracking-tight text-foreground drop-shadow-sm">{account ? `${account.name} Assistants` : 'Assistant'}</span>
        </div>

        {/* Right: User name and switcher buttons */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowOrgSwitcher(true)}
            className="flex items-center gap-2 px-3 py-2 text-sm font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 dark:bg-blue-950 dark:text-blue-300 dark:hover:bg-blue-900 rounded-lg shadow transition"
          >
            <Building2 className="w-4 h-4" />
            Switch Org
          </button>
          <button
            onClick={() => setShowSwitcher(true)}
            className="flex items-center gap-2 px-3 py-2 text-sm font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 dark:bg-purple-950 dark:text-purple-300 dark:hover:bg-purple-900 rounded-lg shadow transition"
          >
            <Settings className="w-4 h-4" />
            Switch Assistant
          </button>
          {/* User dropdown trigger */}
          <div className="relative" ref={userMenuRef}>
            <button
              onClick={() => { 
                setShowUserMenu(v => !v); 
                setShowThemeMenu(false); 
              }}
              className="flex items-center gap-2 px-3 py-1 bg-muted hover:bg-muted/80 rounded-lg shadow-sm text-foreground font-bold focus:outline-none"
            >
              <span className="w-8 h-8 rounded-full bg-pink-200 dark:bg-pink-800 flex items-center justify-center text-lg font-bold text-pink-700 dark:text-pink-300">
                {getInitial(user.name)}
              </span>
              <span className="hidden sm:block max-w-[120px] truncate">{user.name}</span>
              <ChevronDown className="w-4 h-4 text-muted-foreground" />
            </button>
            
            {/* Dropdown menu */}
            {showUserMenu && !showThemeMenu && (
              <div className="absolute right-0 top-full mt-2 w-80 bg-white text-black rounded-xl shadow-2xl z-[9999] border border-gray-200" style={{minWidth: 260}}>
                <div className="flex items-center gap-3 px-5 pt-5 pb-3 border-b border-gray-200">
                  <span className="w-10 h-10 rounded-full bg-pink-400 flex items-center justify-center text-xl font-bold text-white">
                    {getInitial(user.name)}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold truncate">{user.name}</div>
                    <div className="text-sm text-gray-500 truncate">{user.email}</div>
                  </div>
                </div>
                <button className="flex items-center gap-3 w-full px-5 py-3 hover:bg-gray-100 transition text-left">
                  <UserCog className="w-5 h-5 text-gray-500" />
                  <span className="font-medium">Account settings</span>
                </button>
                <button
                  className="flex items-center gap-3 w-full px-5 py-3 hover:bg-gray-100 transition text-left"
                  onClick={() => setShowThemeMenu(true)}
                >
                  <Monitor className="w-5 h-5 text-gray-500" />
                  <span className="font-medium flex-1">Theme</span>
                  <ChevronRight className="w-4 h-4 text-gray-500 ml-auto" />
                </button>
                <div className="border-t border-gray-200 my-1" />
                <button className="flex items-center gap-3 w-full px-5 py-3 hover:bg-gray-100 transition text-left" onClick={handleSignOut}>
                  <LogOut className="w-5 h-5 text-gray-500" />
                  <span className="font-medium">Sign out</span>
                </button>
              </div>
            )}
            {/* Theme submenu */}
            {showThemeMenu && (
              <div className="absolute right-0 top-full mt-2 w-80 bg-white text-black rounded-xl shadow-2xl z-[9999] border border-gray-200" style={{minWidth: 260}}>
                <button
                  className="flex items-center gap-3 w-full px-5 py-3 hover:bg-gray-100 transition text-left"
                  onClick={() => setShowThemeMenu(false)}
                >
                  <ChevronLeft className="w-5 h-5 text-gray-500" />
                  <span className="font-medium">Back</span>
                </button>
                {THEME_OPTIONS.map(opt => (
                  <button
                    key={opt.key}
                    className={`flex items-center gap-3 w-full px-5 py-3 text-left rounded-none transition font-medium ${currentTheme === opt.key ? 'bg-blue-500 text-white' : 'hover:bg-gray-100 text-black'}`}
                    onClick={() => setTheme(opt.key)}
                  >
                    <span className="w-5 h-5">{opt.icon}</span>
                    <span className="flex-1">{opt.label}</span>
                    {currentTheme === opt.key && <Check className="w-5 h-5 text-white ml-auto" />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
        {/* Gradient accent at bottom */}
        <div className="absolute left-4 right-4 bottom-0 h-1 rounded-b-2xl bg-gradient-to-r from-blue-500 via-purple-500 to-pink-400 opacity-60" />
      </header>

      {/* Assistant Switcher Modal */}
      {showSwitcher && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-background rounded-lg p-6 max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-border">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-foreground">Switch Assistant</h2>
              <button
                onClick={() => setShowSwitcher(false)}
                className="text-muted-foreground hover:text-foreground text-2xl font-bold"
              >
                ×
              </button>
            </div>
            <AssistantCards onAssistantSelected={() => setShowSwitcher(false)} />
          </div>
        </div>
      )}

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