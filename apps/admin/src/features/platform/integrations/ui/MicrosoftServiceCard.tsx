'use client';

/**
 * Microsoft Service Card Component
 * 
 * Displays individual Microsoft services (Outlook, Teams, OneDrive, etc.)
 * Each service can be connected independently
 */

import { useState } from 'react';
import { Button, Badge } from '@synteraiq/design-system';
import { CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import { MicrosoftService } from '@/src/features/platform/integrations/config/microsoft-services-config';
import { toast } from 'sonner';

interface MicrosoftServiceCardProps {
  service: MicrosoftService;
  connected: boolean;
  connectionInfo?: {
    email?: string;
    connectedAt?: string;
    scopes?: string[];
  };
  onConnect: () => Promise<void>;
  onDisconnect: () => Promise<void>;
  onConfigure?: () => void;
}

// Color mapping for different services
const getColorClasses = (color: string, connected: boolean) => {
  const colors: Record<string, { bg: string; border: string; icon: string }> = {
    blue: {
      bg: connected ? 'bg-blue-50/30' : 'bg-white',
      border: connected ? 'border-blue-200' : 'border-gray-200',
      icon: 'bg-blue-50',
    },
    sky: {
      bg: connected ? 'bg-sky-50/30' : 'bg-white',
      border: connected ? 'border-sky-200' : 'border-gray-200',
      icon: 'bg-sky-50',
    },
    purple: {
      bg: connected ? 'bg-purple-50/30' : 'bg-white',
      border: connected ? 'border-purple-200' : 'border-gray-200',
      icon: 'bg-purple-50',
    },
    teal: {
      bg: connected ? 'bg-teal-50/30' : 'bg-white',
      border: connected ? 'border-teal-200' : 'border-gray-200',
      icon: 'bg-teal-50',
    },
  };
  
  return colors[color] || colors.blue;
};

export function MicrosoftServiceCard({
  service,
  connected,
  connectionInfo,
  onConnect,
  onDisconnect,
  onConfigure,
}: MicrosoftServiceCardProps) {
  const [isConnecting, setIsConnecting] = useState(false);
  const [isDisconnecting, setIsDisconnecting] = useState(false);

  const colors = getColorClasses(service.color, connected);

  const handleConnect = async () => {
    setIsConnecting(true);
    try {
      await onConnect();
    } catch (error: any) {
      console.error('[Service Card] Connect failed:', error);
    } finally {
      setIsConnecting(false);
    }
  };

  const handleDisconnect = async () => {
    if (!confirm(`Are you sure you want to disconnect ${service.displayName}?`)) {
      return;
    }

    setIsDisconnecting(true);
    try {
      await onDisconnect();
      toast.success(`Disconnected from ${service.displayName}`);
    } catch (error: any) {
      console.error('[Service Card] Disconnect failed:', error);
      toast.error('Failed to disconnect');
    } finally {
      setIsDisconnecting(false);
    }
  };

  const formatDate = (isoString: string | undefined) => {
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
    <div className={`border rounded-lg p-6 hover:shadow-sm transition-shadow ${colors.bg} ${colors.border}`}>
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`w-12 h-12 rounded-lg ${colors.icon} flex items-center justify-center text-2xl`}>
            {service.icon}
          </div>
          <div>
            <h3 className="text-base font-semibold text-gray-900">
              {service.displayName}
            </h3>
            <p className="text-sm text-gray-500">{service.description}</p>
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
      {service.capabilities && service.capabilities.length > 0 && (
        <div className="mb-4">
          <p className="text-xs font-medium text-gray-700 mb-2">Features:</p>
          <div className="flex flex-wrap gap-2">
            {service.capabilities.map((capability) => (
              <span
                key={capability}
                className="inline-flex items-center px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-md capitalize"
              >
                {capability}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Connection Details */}
      {connected && connectionInfo && (
        <div className="mb-4 pt-4 border-t border-gray-200">
          {connectionInfo.email && (
            <div className="text-sm mb-1">
              <span className="text-gray-500">Connected as: </span>
              <span className="font-medium text-gray-900">
                {connectionInfo.email}
              </span>
            </div>
          )}
          {connectionInfo.connectedAt && (
            <div className="text-sm text-gray-500">
              Connected: {formatDate(connectionInfo.connectedAt)}
            </div>
          )}
          {connectionInfo.scopes && connectionInfo.scopes.length > 0 && (
            <div className="text-xs text-gray-500 mt-2">
              Permissions: {connectionInfo.scopes.length} granted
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
            disabled={isConnecting}
            className="h-9 text-sm"
          >
            {isConnecting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Connecting...
              </>
            ) : (
              `Connect ${service.displayName}`
            )}
          </Button>
        )}
      </div>
    </div>
  );
}

