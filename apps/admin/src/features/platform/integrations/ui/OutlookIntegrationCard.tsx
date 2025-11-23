'use client';

/**
 * Outlook Integration Card Component
 * 
 * Displays Outlook connection status and provides connect/disconnect functionality
 */

import { useState, useEffect } from 'react';
import { Button, Badge } from '@synteraiq/design-system';
import { Mail, CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import { outlookConnectionService } from '@/src/features/platform/integrations/services/outlook-connection-service';
import { OutlookConnectionStatus } from '@/src/features/platform/integrations/model/email';
import { toast } from 'sonner';

interface OutlookIntegrationCardProps {
  onSendTestEmail?: () => void;
}

export function OutlookIntegrationCard({ onSendTestEmail }: OutlookIntegrationCardProps) {
  const [connectionStatus, setConnectionStatus] = useState<OutlookConnectionStatus>({
    connected: false,
    email: null,
    connectedAt: null,
  });
  const [isConnecting, setIsConnecting] = useState(false);
  const [isDisconnecting, setIsDisconnecting] = useState(false);

  // Load connection status on mount (check backend)
  useEffect(() => {
    loadConnectionStatus();
  }, []);

  const loadConnectionStatus = async () => {
    // Check backend status first
    const backendStatus = await outlookConnectionService.checkBackendStatus();
    
    if (backendStatus.connected) {
      setConnectionStatus({
        connected: true,
        email: backendStatus.email || null,
        connectedAt: backendStatus.connectedAt || null,
        integrationId: backendStatus.integrationId,
      });
    } else {
      // Fallback to local status
      const localStatus = outlookConnectionService.getOutlookConnectionStatus();
      setConnectionStatus(localStatus);
    }
  };

  const handleConnect = async () => {
    setIsConnecting(true);
    
    try {
      const result = await outlookConnectionService.connectOutlook();
      
      if (result.success) {
        toast.success('Connected to Outlook', {
          description: `Connected as ${result.email}`,
        });
        loadConnectionStatus();
      } else {
        // User cancelled or error occurred
        if (result.error?.includes('cancelled')) {
          toast.info('Connection cancelled');
        } else {
          toast.error('Failed to connect to Outlook', {
            description: result.error || 'Please try again',
          });
        }
      }
    } catch (error: any) {
      console.error('[Outlook Card] Connection error:', error);
      toast.error('Failed to connect to Outlook', {
        description: error?.message || 'An unexpected error occurred',
      });
    } finally {
      setIsConnecting(false);
    }
  };

  const handleDisconnect = async () => {
    setIsDisconnecting(true);
    
    try {
      await outlookConnectionService.disconnectOutlook();
      toast.success('Disconnected from Outlook');
      await loadConnectionStatus();
    } catch (error: any) {
      console.error('[Outlook Card] Disconnect error:', error);
      toast.error('Failed to disconnect', {
        description: error?.message || 'Please try again',
      });
    } finally {
      setIsDisconnecting(false);
    }
  };

  const formatConnectionTime = (isoString: string | null) => {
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
    <div className="border border-gray-200 rounded-lg p-6 bg-white hover:shadow-sm transition-shadow">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-lg bg-blue-50 flex items-center justify-center">
            <Mail className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-gray-900">Microsoft Outlook</h3>
            <p className="text-sm text-gray-500">Email integration</p>
          </div>
        </div>
        
        {/* Status Badge */}
        {connectionStatus.connected ? (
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

      {/* Connection Details */}
      {connectionStatus.connected ? (
        <div className="space-y-2 mb-4">
          <div className="text-sm">
            <span className="text-gray-500">Connected as: </span>
            <span className="font-medium text-gray-900">{connectionStatus.email}</span>
          </div>
          {connectionStatus.connectedAt && (
            <div className="text-sm text-gray-500">
              Connected: {formatConnectionTime(connectionStatus.connectedAt)}
            </div>
          )}
        </div>
      ) : (
        <div className="mb-4">
          <p className="text-sm text-gray-600">
            Connect your Outlook account to send and read emails from the platform.
          </p>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-2">
        {connectionStatus.connected ? (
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
            
            {onSendTestEmail && (
              <Button
                size="sm"
                onClick={onSendTestEmail}
                className="h-9 text-sm"
              >
                <Mail className="w-4 h-4 mr-2" />
                Send Test Email
              </Button>
            )}
          </>
        ) : (
          <Button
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
              <>
                <Mail className="w-4 h-4 mr-2" />
                Connect Outlook
              </>
            )}
          </Button>
        )}
      </div>

      {/* Help Text */}
      {!connectionStatus.connected && (
        <div className="mt-4 pt-4 border-t border-gray-100">
          <p className="text-xs text-gray-500">
            You'll be asked to grant permission to send and read emails on your behalf.
          </p>
        </div>
      )}
    </div>
  );
}

