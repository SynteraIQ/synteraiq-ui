'use client';

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@synteraiq/design-system';
import { 
  listWorkspaceApps, 
  enableApp, 
  disableApp,
  type WorkspaceApp,
  type ListWorkspaceAppsResponse 
} from '@/src/features/apps/api/workspace-apps-api';
import { toast } from 'sonner';
import { Loader2, Search, Settings, Puzzle, CheckCircle2, XCircle, LucideIcon } from 'lucide-react';
// POC: Calendar, HardDrive, Mail imports commented out (Google apps hidden)
// import { Calendar, HardDrive, Mail } from 'lucide-react'; // TODO: Uncomment when Google apps are enabled

// App metadata - can be moved to a config file later
const APP_METADATA: Record<string, { name: string; description: string; icon: LucideIcon }> = {
  highlevel: {
    name: 'GoHighLevel',
    description: 'Connect your CRM to access contacts, appointments, and opportunities',
    icon: Puzzle,
  },
  // POC: Google apps hidden for testing. Uncomment after POC.
  // 'google-calendar': {
  //   name: 'Google Calendar',
  //   description: 'Access and manage your calendar events and schedules',
  //   icon: Calendar,
  // },
  // 'google-drive': {
  //   name: 'Google Drive',
  //   description: 'Access and manage your files and documents from Google Drive',
  //   icon: HardDrive,
  // },
  // gmail: {
  //   name: 'Gmail',
  //   description: 'Read and manage your emails and conversations',
  //   icon: Mail,
  // },
};

export default function AppsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [apps, setApps] = useState<WorkspaceApp[]>([]);
  // Initialize with default apps so they show immediately
  // POC: Only show HighLevel for testing. Google apps are hidden.
  const [availableApps, setAvailableApps] = useState<string[]>(['highlevel']); // TODO: Add back ['google-calendar', 'google-drive', 'gmail'] after POC
  const [enabling, setEnabling] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadApps();
  }, []);

  const loadApps = async () => {
    try {
      setLoading(true);
      const response: ListWorkspaceAppsResponse = await listWorkspaceApps();
      console.log('Apps API Response:', response);
      setApps(response.apps || []);
      
      // Always use default apps - these are the apps we know about in the UI
      // The API's available_apps is informational and can be used for filtering if needed
      // POC: Only show HighLevel for testing
      const defaultApps = ['highlevel']; // TODO: Add back ['google-calendar', 'google-drive', 'gmail'] after POC
      setAvailableApps(defaultApps);
      console.log('Available apps:', defaultApps);
    } catch (error: any) {
      console.error('Failed to load apps:', error);
      
      // Don't show error toast for auth errors - they trigger redirects
      // Only show for other errors
      if (error.statusCode !== 401 && error.statusCode !== 403) {
        toast.error(error.message || 'Failed to load apps');
      }
      
      // Always show default apps even on error (they're disabled until enabled via API)
      // POC: Only show HighLevel for testing
      const defaultApps = ['highlevel']; // TODO: Add back ['google-calendar', 'google-drive', 'gmail'] after POC
      setAvailableApps(defaultApps);
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = async (appSlug: string, currentStatus: 'enabled' | 'disabled') => {
    try {
      setEnabling(appSlug);
      if (currentStatus === 'enabled') {
        await disableApp(appSlug);
        toast.success(`${APP_METADATA[appSlug]?.name || appSlug} disabled`);
      } else {
        // For HighLevel, API token is optional (can use agency provisioning)
        // If token validation fails, backend will return error with details
        await enableApp(appSlug); // Backend handles token validation (optional api_token can be passed if needed)
        toast.success(`${APP_METADATA[appSlug]?.name || appSlug} enabled`);
      }
      await loadApps();
    } catch (error: any) {
      // Extract error message from response if available
      const errorMessage = error.message || error.detail || `Failed to ${currentStatus === 'enabled' ? 'disable' : 'enable'} app`;
      toast.error(errorMessage);
      console.error(`Failed to ${currentStatus === 'enabled' ? 'disable' : 'enable'} ${appSlug}:`, error);
    } finally {
      setEnabling(null);
    }
  };

  const getApp = (appSlug: string): WorkspaceApp | undefined => {
    return apps.find(a => a.app_slug === appSlug);
  };

  const getAppMetadata = (appSlug: string) => {
    return APP_METADATA[appSlug] || {
      name: appSlug.charAt(0).toUpperCase() + appSlug.slice(1),
      description: 'Workspace application',
      icon: Puzzle,
    };
  };

  // Filter apps based on search query
  const filteredApps = useMemo(() => {
    if (!searchQuery.trim()) return availableApps;
    const query = searchQuery.toLowerCase();
    return availableApps.filter(appSlug => {
      const metadata = getAppMetadata(appSlug);
      return (
        metadata.name.toLowerCase().includes(query) ||
        metadata.description.toLowerCase().includes(query) ||
        appSlug.toLowerCase().includes(query)
      );
    });
  }, [availableApps, searchQuery]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-background">
      <main className="flex-1 overflow-y-auto">
        <div className="container mx-auto px-6 py-8 max-w-4xl">
          {/* Page Header - ChatGPT style */}
          <div className="mb-8">
            <h1 className="text-2xl font-semibold text-foreground mb-2">Apps</h1>
            <p className="text-sm text-muted-foreground">
              Enable apps to extend your workspace capabilities
            </p>
          </div>

          {/* Search Bar - ChatGPT style */}
          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search apps..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
              />
            </div>
          </div>

          {/* Apps Grid - ChatGPT style */}
          {filteredApps.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-sm text-muted-foreground">
                {searchQuery ? 'No apps found matching your search' : 'No apps available'}
              </p>
            </div>
          ) : (
            <div className="grid gap-3">
              {filteredApps.map((appSlug) => {
                const app = getApp(appSlug);
                const isEnabled = app?.status === 'enabled';
                const isProcessing = enabling === appSlug;
                const metadata = getAppMetadata(appSlug);

                return (
                  <div
                    key={appSlug}
                    className={`group relative flex items-center gap-4 p-4 rounded-lg border transition-all ${
                      isEnabled
                        ? 'border-primary/20 bg-primary/5 hover:bg-primary/10'
                        : 'border-border bg-background hover:bg-muted/40'
                    } ${isProcessing ? 'opacity-60 pointer-events-none' : ''}`}
                  >
                    {/* App Icon */}
                    <div
                      className={`flex-shrink-0 w-12 h-12 rounded-lg flex items-center justify-center transition-colors ${
                        isEnabled
                          ? 'bg-primary/10 text-primary'
                          : 'bg-muted text-muted-foreground'
                      }`}
                    >
                      <metadata.icon className="h-5 w-5" />
                    </div>

                    {/* App Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-sm font-semibold text-foreground">
                          {metadata.name}
                        </h3>
                        {isEnabled && (
                          <CheckCircle2 className="h-4 w-4 text-emerald-600 flex-shrink-0" />
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-2">
                        {metadata.description}
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-3 flex-shrink-0">
                      {isEnabled && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => router.push(`/apps/${appSlug}`)}
                          className="text-xs"
                        >
                          <Settings className="h-3.5 w-3.5 mr-1.5" />
                          Settings
                        </Button>
                      )}
                      
                      {/* Toggle Switch - ChatGPT style */}
                      <button
                        onClick={() => handleToggle(appSlug, isEnabled ? 'enabled' : 'disabled')}
                        disabled={isProcessing}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary/20 focus:ring-offset-2 ${
                          isEnabled 
                            ? 'bg-primary' 
                            : 'bg-gray-300 dark:bg-gray-600 border border-gray-400 dark:border-gray-500'
                        } ${isProcessing ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}
                        role="switch"
                        aria-checked={isEnabled}
                        aria-label={`${isEnabled ? 'Disable' : 'Enable'} ${metadata.name}`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full transition-transform shadow-md ${
                            isEnabled 
                              ? 'translate-x-6 bg-white' 
                              : 'translate-x-1 bg-white border border-gray-300 dark:border-gray-400'
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
