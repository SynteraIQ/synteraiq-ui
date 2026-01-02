'use client';

import { useEffect, useState } from 'react';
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
import { Loader2, Power, PowerOff, Settings } from 'lucide-react';

export default function AppsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [apps, setApps] = useState<WorkspaceApp[]>([]);
  const [availableApps, setAvailableApps] = useState<string[]>([]);
  const [enabling, setEnabling] = useState<string | null>(null);

  useEffect(() => {
    loadApps();
  }, []);

  const loadApps = async () => {
    try {
      setLoading(true);
      const response: ListWorkspaceAppsResponse = await listWorkspaceApps();
      setApps(response.apps);
      setAvailableApps(response.available_apps || ['highlevel']);
    } catch (error: any) {
      toast.error(error.message || 'Failed to load apps');
    } finally {
      setLoading(false);
    }
  };

  const handleEnable = async (appSlug: string) => {
    try {
      setEnabling(appSlug);
      await enableApp(appSlug);
      toast.success(`${appSlug} enabled successfully`);
      await loadApps();
    } catch (error: any) {
      toast.error(error.message || `Failed to enable ${appSlug}`);
    } finally {
      setEnabling(null);
    }
  };

  const handleDisable = async (appSlug: string) => {
    try {
      setEnabling(appSlug);
      await disableApp(appSlug);
      toast.success(`${appSlug} disabled successfully`);
      await loadApps();
    } catch (error: any) {
      toast.error(error.message || `Failed to disable ${appSlug}`);
    } finally {
      setEnabling(null);
    }
  };

  const getApp = (appSlug: string): WorkspaceApp | undefined => {
    return apps.find(a => a.app_slug === appSlug);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Simple header */}
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-xl font-semibold">SynteraIQ</h1>
          <Button variant="ghost" size="sm">
            <Settings className="h-4 w-4" />
          </Button>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-2">Apps</h2>
          <p className="text-gray-600">Enable and manage workspace apps</p>
        </div>

        <div className="space-y-4">
          {availableApps.map((appSlug) => {
            const app = getApp(appSlug);
            const isEnabled = app?.status === 'enabled';
            const isProcessing = enabling === appSlug;

            return (
              <div
                key={appSlug}
                className="border rounded-lg p-6 bg-white flex items-center justify-between"
              >
                <div>
                  <h3 className="text-xl font-semibold capitalize">{appSlug}</h3>
                  <p className="text-gray-600 mt-1">
                    {isEnabled ? 'Enabled' : 'Disabled'}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  {isEnabled && (
                    <Button
                      variant="outline"
                      onClick={() => router.push(`/apps/${appSlug}`)}
                    >
                      Manage
                    </Button>
                  )}
                  <Button
                    variant={isEnabled ? 'destructive' : 'default'}
                    onClick={() => isEnabled ? handleDisable(appSlug) : handleEnable(appSlug)}
                    disabled={isProcessing}
                  >
                    {isProcessing ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : isEnabled ? (
                      <>
                        <PowerOff className="h-4 w-4 mr-2" />
                        Disable
                      </>
                    ) : (
                      <>
                        <Power className="h-4 w-4 mr-2" />
                        Enable
                      </>
                    )}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

