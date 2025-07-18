'use client';
import { useOrgAssistant } from '../context/OrgAssistantContext';
import { ChevronDown, Settings, Building2, Sparkles, LogOut, Monitor, ChevronRight, UserCog, Sun, Moon, Check, ChevronLeft, Bot, Users, Plus, MapPin, Home, ArrowRight } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { AssistantCards } from './AssistantCards';
import { useTheme } from 'next-themes';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@ui/card';
import { Button } from '@ui/button';


const THEME_OPTIONS = [
  { key: 'system', label: 'System', icon: <Settings className="w-5 h-5" /> },
  { key: 'light', label: 'Light', icon: <Sun className="w-5 h-5" /> },
  { key: 'dark', label: 'Dark', icon: <Moon className="w-5 h-5" /> },
];

export function TopBar() {
  const { user, account, organizations, regions, selectedOrgId, selectedRegionId, selectedAssistantId, setOrg, setRegion, setAssistant, assistants } = useOrgAssistant();
  const [showSwitcher, setShowSwitcher] = useState(false);
  const [showOrgSwitcher, setShowOrgSwitcher] = useState(false);
  const [showRegionSwitcher, setShowRegionSwitcher] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showThemeMenu, setShowThemeMenu] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const { theme, setTheme, resolvedTheme } = useTheme();
  const router = useRouter();

  // Get current organization, region, and assistant names
  const currentOrg = organizations.find(o => o.id === selectedOrgId);
  const currentRegion = regions.find(r => r.id === selectedRegionId);
  const currentAssistant = assistants.find(a => a.id === selectedAssistantId);

  // Check if there are multiple options for each level
  const hasMultipleOrgs = organizations.length > 1;
  const orgRegions = regions.filter(r => r.orgId === selectedOrgId);
  const hasMultipleRegions = orgRegions.length > 1;
  const regionAssistants = assistants.filter(a => a.regionId === selectedRegionId);
  const hasMultipleAssistants = regionAssistants.length > 1;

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

        {/* Center: Navigation breadcrumbs */}
        <div className="flex items-center gap-2 text-sm">
          <button
            onClick={() => router.push('/dashboard')}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100 transition"
          >
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-purple-600 to-purple-400 flex items-center justify-center">
              <Home className="w-3 h-3 text-white" />
            </div>
            <span>Account</span>
          </button>
          <ChevronRight className="w-4 h-4 text-gray-400" />
          <button
            onClick={() => router.push(`/dashboard/${selectedOrgId}`)}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100 transition"
          >
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-600 to-blue-400 flex items-center justify-center">
              <Building2 className="w-3 h-3 text-white" />
            </div>
            <span>{currentOrg?.name}</span>
          </button>
          <ChevronRight className="w-4 h-4 text-gray-400" />
          <button
            onClick={() => router.push(`/dashboard/${selectedOrgId}/regions/${selectedRegionId}`)}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100 transition"
          >
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-green-600 to-green-400 flex items-center justify-center">
              <MapPin className="w-3 h-3 text-white" />
            </div>
            <span>{currentRegion?.name}</span>
          </button>
          <ChevronRight className="w-4 h-4 text-gray-400" />
          <button
            onClick={() => router.push(`/dashboard/${selectedOrgId}/regions/${selectedRegionId}/assistants/${selectedAssistantId}`)}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100 transition"
          >
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-purple-600 to-purple-400 flex items-center justify-center">
              <Bot className="w-3 h-3 text-white" />
            </div>
            <span>{currentAssistant?.name}</span>
          </button>
        </div>



        {/* Right: User name and switcher buttons */}
        <div className="flex items-center gap-3">
          {/* Organization Switcher - Only show if multiple orgs */}
          {hasMultipleOrgs && (
            <button
              onClick={() => setShowOrgSwitcher(true)}
              className="flex items-center gap-2 px-3 py-2 text-sm font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 dark:bg-blue-950 dark:text-blue-300 dark:hover:bg-blue-900 rounded-lg shadow transition"
            >
              <Building2 className="w-4 h-4" />
              {currentOrg?.name || 'Switch Org'}
            </button>
          )}

          {/* Region Switcher - Only show if multiple regions */}
          {hasMultipleRegions && (
            <button
              onClick={() => setShowRegionSwitcher(true)}
              className="flex items-center gap-2 px-3 py-2 text-sm font-semibold text-green-700 bg-green-50 hover:bg-green-100 dark:bg-green-950 dark:text-green-300 dark:hover:bg-green-900 rounded-lg shadow transition"
            >
              <MapPin className="w-4 h-4" />
              {currentRegion?.name || 'Switch Region'}
            </button>
          )}

          {/* Assistant Switcher - Only show if multiple assistants */}
          {hasMultipleAssistants && (
            <button
              onClick={() => setShowSwitcher(true)}
              className="flex items-center gap-2 px-3 py-2 text-sm font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 dark:bg-purple-950 dark:text-purple-300 dark:hover:bg-purple-900 rounded-lg shadow transition"
            >
              <Bot className="w-4 h-4" />
              {currentAssistant?.name || 'Switch Assistant'}
            </button>
          )}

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
            
            {/* Organization and Region Context */}
            <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-950 rounded-lg">
              <div className="flex items-center gap-3">
                <Building2 className="w-5 h-5 text-blue-600" />
                <div>
                  <h3 className="font-semibold text-blue-900 dark:text-blue-100">
                    {currentOrg?.name} - {currentRegion?.name}
                  </h3>
                  <p className="text-sm text-blue-700 dark:text-blue-300">
                    Select an assistant to manage within this region
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {(() => {
                const regionAssistants = assistants.filter(a => a.regionId === selectedRegionId);
                const hasMultipleAssistants = regionAssistants.length > 1;
                
                return regionAssistants.map((assistant) => {
                  const isCurrentAssistant = assistant.id === selectedAssistantId;
                  return (
                    <div key={assistant.id} className="space-y-4">
                      <Card className={`bg-white dark:bg-gray-800 border-2 hover:shadow-lg transition-shadow relative ${
                        isCurrentAssistant 
                          ? 'border-purple-500 bg-purple-50 dark:bg-purple-950' 
                          : 'border-gray-200 dark:border-gray-700'
                      }`}>
                        {!hasMultipleAssistants && (
                          <div className="absolute top-2 right-2">
                            <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                              Only Assistant
                            </span>
                          </div>
                        )}
                        <CardHeader className="pb-3">
                          <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                              isCurrentAssistant 
                                ? 'bg-purple-200 dark:bg-purple-800' 
                                : 'bg-purple-100 dark:bg-purple-900'
                            }`}>
                              <Bot className={`w-5 h-5 ${
                                isCurrentAssistant 
                                  ? 'text-purple-700 dark:text-purple-300' 
                                  : 'text-purple-600 dark:text-purple-400'
                              }`} />
                            </div>
                            <div>
                              <CardTitle className={`text-lg font-semibold ${
                                isCurrentAssistant 
                                  ? 'text-purple-900 dark:text-purple-100' 
                                  : 'text-gray-900 dark:text-gray-100'
                              }`}>
                                {assistant.name}
                                {isCurrentAssistant && (
                                  <span className="ml-2 text-sm text-purple-600 dark:text-purple-400 font-normal">
                                    (Current)
                                  </span>
                                )}
                              </CardTitle>
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                Role: {assistant.role}
                              </p>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent className="pt-0">
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="text-sm text-gray-600 dark:text-gray-400">Status:</span>
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                assistant.status === 'Active' 
                                  ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300' 
                                  : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
                              }`}>
                                {assistant.status}
                              </span>
                            </div>
                            
                            <div className="flex gap-2">
                              <Button 
                                className="flex-1 bg-purple-600 hover:bg-purple-700 text-white"
                                onClick={() => {
                                  setAssistant(assistant.id);
                                  setShowSwitcher(false);
                                  router.push(`/dashboard/${selectedOrgId}/regions/${selectedRegionId}/assistants/${assistant.id}`);
                                }}
                              >
                                <Bot className="w-4 h-4 mr-2" />
                                {isCurrentAssistant ? 'Continue Managing' : 'Manage Assistant'}
                              </Button>
                              <Button 
                                variant="outline"
                                className="flex-1"
                                onClick={() => {
                                  setAssistant(assistant.id);
                                  setShowSwitcher(false);
                                  router.push(`/dashboard/${selectedOrgId}/regions/${selectedRegionId}/assistants/${assistant.id}/users`);
                                }}
                              >
                                <Users className="w-4 h-4 mr-2" />
                                Users
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  );
                });
              })()}
              
              {/* Create New Assistant Card */}
              <Card className="bg-white dark:bg-gray-800 border-2 border-dashed border-gray-300 dark:border-gray-600 hover:border-purple-400 dark:hover:border-purple-400 transition-colors cursor-pointer">
                <CardContent className="flex flex-col items-center justify-center py-8">
                  <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center mb-4">
                    <Plus className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
                    Create New Assistant
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 text-center mb-4">
                    Add a new AI assistant to this region
                  </p>
                  <Button 
                    className="bg-purple-600 hover:bg-purple-700 text-white"
                    onClick={() => {
                      setShowSwitcher(false);
                      router.push(`/dashboard/${selectedOrgId}/regions/${selectedRegionId}/assistants/create`);
                    }}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Create Assistant
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      )}

      {/* Region Switcher Modal */}
      {showRegionSwitcher && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-background rounded-lg p-6 max-w-2xl w-full border border-border">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-foreground">Switch Region</h2>
              <button
                onClick={() => setShowRegionSwitcher(false)}
                className="text-muted-foreground hover:text-foreground text-2xl font-bold"
              >
                ×
              </button>
            </div>
            
            {/* Organization Context */}
            <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-950 rounded-lg">
              <div className="flex items-center gap-3">
                <Building2 className="w-5 h-5 text-blue-600" />
                <div>
                  <h3 className="font-semibold text-blue-900 dark:text-blue-100">
                    {currentOrg?.name}
                  </h3>
                  <p className="text-sm text-blue-700 dark:text-blue-300">
                    Select a region within this organization
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <p className="text-muted-foreground mb-6">Select a region to switch to:</p>
              {regions
                .filter(region => region.orgId === selectedOrgId)
                .map(region => (
                  <button
                    key={region.id}
                    onClick={() => {
                      setRegion(region.id);
                      setShowRegionSwitcher(false);
                      // Navigate to the region's dashboard
                      router.push(`/dashboard/${selectedOrgId}/regions/${region.id}`);
                    }}
                    className={`w-full p-4 border-2 rounded-lg text-left transition-all hover:shadow-md ${
                      selectedRegionId === region.id
                        ? 'border-green-500 bg-green-50 dark:bg-green-950'
                        : 'border-border bg-background hover:border-border/80'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <MapPin className={`w-6 h-6 ${
                        selectedRegionId === region.id ? 'text-green-500' : 'text-muted-foreground'
                      }`} />
                      <div>
                        <div className={`font-semibold ${
                          selectedRegionId === region.id ? 'text-green-900 dark:text-green-100' : 'text-foreground'
                        }`}>
                          {region.name}
                        </div>
                        {selectedRegionId === region.id && (
                          <div className="text-sm text-green-600 dark:text-green-400">Currently selected</div>
                        )}
                      </div>
                    </div>
                  </button>
                ))}
            </div>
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