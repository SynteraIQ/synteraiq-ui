'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@synteraiq/design-system';
import { 
  getHighLevelStatus, 
  getHighLevelDeeplinks,
  type HighLevelStatus,
  type HighLevelDeeplink 
} from '@/src/features/apps/api/workspace-apps-api';
import { toast } from 'sonner';
import { Loader2, ExternalLink, ArrowLeft } from 'lucide-react';

export default function HighLevelAppPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<HighLevelStatus | null>(null);
  const [deeplinks, setDeeplinks] = useState<HighLevelDeeplink[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [statusData, deeplinksData] = await Promise.all([
        getHighLevelStatus(),
        getHighLevelDeeplinks(),
      ]);
      setStatus(statusData);
      setDeeplinks(deeplinksData.deeplinks);
    } catch (error: any) {
      toast.error(error.message || 'Failed to load HighLevel data');
    } finally {
      setLoading(false);
    }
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
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-8">
          <Button
            variant="ghost"
            onClick={() => router.push('/apps')}
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Apps
          </Button>
          <h2 className="text-2xl font-bold mb-2">HighLevel</h2>
          <p className="text-gray-600">Manage your HighLevel integration</p>
        </div>

        <div className="space-y-6">
          {/* Status Card */}
          <div className="border rounded-lg p-6 bg-white">
            <h3 className="text-xl font-semibold mb-4">Status</h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Status:</span>
                <span className={`font-semibold ${status?.enabled ? 'text-green-600' : 'text-gray-600'}`}>
                  {status?.enabled ? 'Enabled' : 'Disabled'}
                </span>
              </div>
              {status?.location_id && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Location ID:</span>
                  <span className="font-mono text-sm">{status.location_id}</span>
                </div>
              )}
              {status?.mode && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Mode:</span>
                  <span className="font-semibold capitalize">{status.mode.replace('_', ' ')}</span>
                </div>
              )}
            </div>
          </div>

          {/* Deeplinks Card */}
          {deeplinks.length > 0 && (
            <div className="border rounded-lg p-6 bg-white">
              <h3 className="text-xl font-semibold mb-4">Quick Links</h3>
              <div className="space-y-2">
                {deeplinks.map((link) => (
                  <a
                    key={link.name}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div>
                      <div className="font-semibold">{link.name}</div>
                      {link.description && (
                        <div className="text-sm text-gray-600">{link.description}</div>
                      )}
                    </div>
                    <ExternalLink className="h-4 w-4 text-gray-400" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

