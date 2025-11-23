'use client';

/**
 * Integration Provider Card Component
 * 
 * Displays a single integration provider with connect/disconnect functionality
 */

import { useState } from 'react';
import { Button, Badge } from '@synteraiq/design-system';
import { CheckCircle2, XCircle, Loader2, Mail, Calendar, FileText, Users } from 'lucide-react';
import { IntegrationProvider, UserIntegration } from '@/src/features/platform/integrations/services/integrations-api-service';
import { toast } from 'sonner';

interface IntegrationProviderCardProps {
  provider: IntegrationProvider;
  userIntegration?: UserIntegration;
  connected: boolean;
  onConnect: () => Promise<void>;
  onDisconnect: () => Promise<void>;
  onConfigure?: () => void;
}

// Map capability names to icons
const getCapabilityIcon = (capability: string) => {
  const icons: Record<string, React.ReactNode> = {
    email: <Mail className="w-4 h-4" />,
    calendar: <Calendar className="w-4 h-4" />,
    files: <FileText className="w-4 h-4" />,
    drive: <FileText className="w-4 h-4" />,
    teams: <Users className="w-4 h-4" />,
  };
  return icons[capability.toLowerCase()] || <FileText className="w-4 h-4" />;
};

// Map provider names to emoji/icon
const getProviderIcon = (name: string) => {
  const icons: Record<string, string> = {
    microsoft_365: '🔷',
    google_workspace: '🔴',
    salesforce: '☁️',
    slack: '💬',
    dropbox: '📦',
    box: '📦',
  };
  return icons[name] || '🔗';
};

export function IntegrationProviderCard({
  provider,
  userIntegration,
  connected,
  onConnect,
  onDisconnect,
  onConfigure,
}: IntegrationProviderCardProps) {
  const [isConnecting, setIsConnecting] = useState(false);
  const [isDisconnecting, setIsDisconnecting] = useState(false);

  const handleConnect = async () => {
    setIsConnecting(true);
    try {
      await onConnect();
    } catch (error: any) {
      console.error('[Provider Card] Connect failed:', error);
    } finally {
      setIsConnecting(false);
    }
  };

  const handleDisconnect = async () => {
    if (!confirm(`Are you sure you want to disconnect ${provider.display_name}?`)) {
      return;
    }

    setIsDisconnecting(true);
    try {
      await onDisconnect();
      toast.success(`Disconnected from ${provider.display_name}`);
    } catch (error: any) {
      console.error('[Provider Card] Disconnect failed:', error);
      toast.error('Failed to disconnect');
    } finally {
      setIsDisconnecting(false);
    }
  };

  const formatDate = (isoString: string | null | undefined) => {
    if (!isoString) return '';
    try {
      const date = new Date(isoString);
      return date.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      });
    } catch {
      return '';
    }
  };

  return (
    <div className={`border rounded-lg p-6 bg-white hover:shadow-sm transition-shadow ${connected ? 'border-green-200 bg-green-50/30' : 'border-gray-200'}`}>
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-lg bg-blue-50 flex items-center justify-center text-2xl">
            {getProviderIcon(provider.name)}
          </div>
          <div>
            <h3 className="text-base font-semibold text-gray-900">
              {provider.display_name}
            </h3>
            <p className="text-sm text-gray-500 capitalize">{provider.provider_type}</p>
          </div>
        </div>

        {/* Status Badge */}
        {connected ? (
          <Badge variant="success" className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Connected
          </Badge>
        ) : (
          <Badge variant="secondary" className="flex items-center gap-1.5">
            <XCircle className="w-3.5 h-3.5" />
            Not Connected
          </Badge>
        )}
      </div>

      {/* Capabilities */}
      {provider.capabilities && provider.capabilities.length > 0 && (
        <div className="mb-4">
          <p className="text-xs font-medium text-gray-700 mb-2">Features:</p>
          <div className="flex flex-wrap gap-2">
            {provider.capabilities.map((capability) => (
              <span
                key={capability}
                className="inline-flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-md capitalize"
              >
                {getCapabilityIcon(capability)}
                {capability}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Connection Details */}
      {connected && userIntegration && (
        <div className="mb-4 pt-4 border-t border-gray-200">
          {userIntegration.provider_metadata?.mail && (
            <div className="text-sm mb-1">
              <span className="text-gray-500">Connected as: </span>
              <span className="font-medium text-gray-900">
                {userIntegration.provider_metadata.mail}
              </span>
            </div>
          )}
          {userIntegration.consent_granted_at && (
            <div className="text-sm text-gray-500">
              Connected: {formatDate(userIntegration.consent_granted_at)}
            </div>
          )}
          {userIntegration.last_sync_at && (
            <div className="text-sm text-gray-500">
              Last synced: {formatDate(userIntegration.last_sync_at)}
            </div>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-2">
        {connected ? (
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={handleDisconnect}
              disabled={isDisconnecting}
              className="h-9 text-sm"
            >
              {isDisconnecting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Disconnecting...
                </>
              ) : (
                'Disconnect'
              )}
            </Button>

            {onConfigure && (
              <Button
                variant="outline"
                size="sm"
                onClick={onConfigure}
                className="h-9 text-sm"
              >
                Configure
              </Button>
            )}
          </>
        ) : (
          <Button
            size="sm"
            onClick={handleConnect}
            disabled={isConnecting || provider.status !== 'active'}
            className="h-9 text-sm"
          >
            {isConnecting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Connecting...
              </>
            ) : (
              `Connect ${provider.display_name}`
            )}
          </Button>
        )}
      </div>

      {/* Provider Status Warning */}
      {provider.status !== 'active' && (
        <div className="mt-3 p-2 bg-yellow-50 border border-yellow-200 rounded text-xs text-yellow-800">
          This integration is currently unavailable
        </div>
      )}
    </div>
  );
}

