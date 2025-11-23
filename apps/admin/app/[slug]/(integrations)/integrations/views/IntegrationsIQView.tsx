'use client';

import { useState, useEffect } from 'react';
import { exportWithPermissions } from '@/src/features/platform/compliance/hoc/export-with-permissions';
import { PERMISSIONS } from '@synteraiq/compliance-iq';
import { IQPanelView, LinearTable, LinearTableColumn, Button, Badge } from '@synteraiq/design-system';
import { SendTestEmailDialog } from '@/src/features/platform/integrations/ui/SendTestEmailDialog';
import { SendTestTeamsMessageDialog } from '@/src/features/platform/integrations/ui/SendTestTeamsMessageDialog';
import { 
  integrationsApiService,
  IntegrationProvider,
  UserIntegration,
} from '@/src/features/platform/integrations/services/integrations-api-service';
import { outlookConnectionService } from '@/src/features/platform/integrations/services/outlook-connection-service';
import { microsoftServicesApi, MicrosoftServiceStatus } from '@/src/features/platform/integrations/services/microsoft-services-api';
import { MICROSOFT_SERVICES, MicrosoftService } from '@/src/features/platform/integrations/config/microsoft-services-config';
import { toast } from 'sonner';
import { Loader2, CheckCircle2, XCircle, Settings } from 'lucide-react';

interface IntegrationsIQViewProps {
    accountSlug: string;
}

// Unified integration row type for the table
interface IntegrationRow {
    id: string;
    name: string;
    displayName: string;
    description: string;
    icon: string;
    type: 'microsoft_service' | 'provider';
    connected: boolean;
    email?: string;
    connectedAt?: string;
    capabilities?: string[];
    // Original data
    service?: MicrosoftService;
    provider?: IntegrationProvider;
    userIntegration?: UserIntegration;
}

export const IntegrationsIQViewComponent = ({ accountSlug }: IntegrationsIQViewProps) => {
    const [isTestEmailDialogOpen, setIsTestEmailDialogOpen] = useState(false);
    const [isTestTeamsMessageDialogOpen, setIsTestTeamsMessageDialogOpen] = useState(false);
    const [providers, setProviders] = useState<IntegrationProvider[]>([]);
    const [userIntegrations, setUserIntegrations] = useState<UserIntegration[]>([]);
    const [microsoftServices, setMicrosoftServices] = useState<MicrosoftServiceStatus[]>([]);
    const [loading, setLoading] = useState(true);
    const [connecting, setConnecting] = useState<string | null>(null);
    const [disconnecting, setDisconnecting] = useState<string | null>(null);

    // Load data on mount
    useEffect(() => {
        loadIntegrationsData();
    }, []);

    const loadIntegrationsData = async () => {
        try {
            setLoading(true);

            // Load Microsoft services with status
            const servicesResult = await microsoftServicesApi.getServicesStatus();
            if (servicesResult.success && servicesResult.data) {
                console.log('[Integrations View] Microsoft services loaded:', servicesResult.data);
                setMicrosoftServices(servicesResult.data.services);
            }

            // Load other available providers (non-Microsoft)
            const providersResult = await integrationsApiService.getAvailableProviders();
            if (providersResult.success && providersResult.providers) {
                const nonMicrosoftProviders = providersResult.providers.filter(
                    p => p.name !== 'microsoft_365'
                );
                setProviders(nonMicrosoftProviders);
            }

            // Load user's connected integrations (for non-Microsoft services)
            const integrationsResult = await integrationsApiService.getUserIntegrations();
            if (integrationsResult.success && integrationsResult.integrations) {
                const nonMicrosoftIntegrations = integrationsResult.integrations.filter(
                    i => i.provider_name !== 'microsoft_365'
                );
                setUserIntegrations(nonMicrosoftIntegrations);
            }
        } catch (error) {
            console.error('[Integrations View] Failed to load data:', error);
            toast.error('Failed to load integrations');
        } finally {
            setLoading(false);
        }
    };

    const isProviderConnected = (providerName: string) => {
        return integrationsApiService.isProviderConnected(providerName, userIntegrations);
    };

    const getUserIntegration = (providerName: string) => {
        return integrationsApiService.getUserIntegrationForProvider(providerName, userIntegrations);
    };

    const handleConnectMicrosoftService = async (service: MicrosoftService) => {
        setConnecting(service.id);

        try {
            console.log('[Integrations View] ===== CONNECTING TO MICROSOFT SERVICE =====');
            console.log('[Integrations View] Service:', service.displayName);
            console.log('[Integrations View] Service ID:', service.id);
            
            // Use individual service connection
            const result = await outlookConnectionService.connectMicrosoftService(service);
            
            console.log('[Integrations View] Connection result:', result);
            
            if (result.success) {
                toast.success(`Connected to ${service.displayName}`, {
                    description: `Connected as ${result.email}`,
                });
                
                // Optimistically update the state instead of full refresh
                setMicrosoftServices(prev => prev.map(s => 
                    s.id === service.id 
                        ? { ...s, connected: true, email: result.email, connected_at: new Date().toISOString() }
                        : s
                ));
            } else if (result.error && !result.error.includes('cancelled')) {
                // Check for popup blocker error
                if (result.error.includes('popup') || result.error.includes('window') || result.error.includes('POPUP_BLOCKED')) {
                    toast.error('⚠️ Popup Blocked by Browser', {
                        description: (
                            <div className="space-y-2">
                                <p>Your browser blocked the Microsoft consent popup.</p>
                                <p className="font-semibold">To fix this:</p>
                                <ol className="list-decimal ml-4 space-y-1">
                                    <li>Look for a popup blocker icon in your browser's address bar</li>
                                    <li>Click it and select "Always allow popups from this site"</li>
                                    <li>Try connecting again</li>
                                </ol>
                            </div>
                        ),
                        duration: 15000,
                    });
                } else {
                    toast.error(`Failed to connect to ${service.displayName}`, {
                        description: result.error,
                    });
                }
            }
        } catch (error: any) {
            console.error('[Integrations View] Service connection failed:', error);
            if (!error?.message?.includes('cancelled')) {
                // Check for popup blocker error
                if (error?.message?.includes('popup') || error?.message?.includes('window')) {
                    toast.error('Popup Blocked', {
                        description: 'Please allow popups for this site and try again. Check your browser\'s address bar for a popup blocker icon.',
                        duration: 10000,
                    });
                } else {
                    toast.error(`Failed to connect to ${service.displayName}`);
                }
            }
        } finally {
            setConnecting(null);
        }
    };

    const handleDisconnectMicrosoftService = async (service: MicrosoftService) => {
        setDisconnecting(service.id);
        
        try {
            await outlookConnectionService.disconnectMicrosoftService(service);
            toast.success(`Disconnected from ${service.displayName}`);
            
            // Optimistically update the state instead of full refresh
            setMicrosoftServices(prev => prev.map(s => 
                s.id === service.id 
                    ? { ...s, connected: false, email: undefined, connected_at: undefined }
                    : s
            ));
        } catch (error: any) {
            console.error('[Integrations View] Service disconnect failed:', error);
            toast.error(`Failed to disconnect from ${service.displayName}`);
        } finally {
            setDisconnecting(null);
        }
    };

    const handleConnect = async (provider: IntegrationProvider) => {
        setConnecting(provider.name);

        try {
            // Other providers not yet implemented
            toast.info(`${provider.display_name} connection coming soon`);
        } catch (error: any) {
            console.error('[Integrations View] Connection failed:', error);
            toast.error(`Failed to connect to ${provider.display_name}`);
        } finally {
            setConnecting(null);
        }
    };

    const handleDisconnect = async (provider: IntegrationProvider) => {
        const integration = getUserIntegration(provider.name);
        if (!integration) return;

        setDisconnecting(provider.name);

        try {
            const result = await integrationsApiService.disconnectIntegration(integration.id);
            if (!result.success) {
                throw new Error(result.error);
            }
            
            toast.success(`Disconnected from ${provider.display_name}`);
            
            // Optimistically update the state instead of full refresh
            setUserIntegrations(prev => prev.filter(i => i.id !== integration.id));
        } catch (error: any) {
            console.error('[Integrations View] Disconnect failed:', error);
            toast.error(`Failed to disconnect from ${provider.display_name}`);
        } finally {
            setDisconnecting(null);
        }
    };

    const handleConfigureService = (serviceId: string) => {
        // For Outlook, open test email dialog
        // For Teams, open test message dialog
        const service = microsoftServices.find(s => s.id === serviceId);
        if (serviceId === 'outlook' && service?.connected) {
            setIsTestEmailDialogOpen(true);
        } else if (serviceId === 'teams' && service?.connected) {
            setIsTestTeamsMessageDialogOpen(true);
        } else {
            toast.info('Configuration options coming soon');
        }
    };

    // Get connection status for a Microsoft service from backend data
    const getMicrosoftServiceStatus = (serviceId: string): MicrosoftServiceStatus | undefined => {
        return microsoftServices.find(s => s.id === serviceId);
    };

    // Build unified table data
    const buildTableData = (): IntegrationRow[] => {
        const rows: IntegrationRow[] = [];

        // Add Microsoft services from backend
        microsoftServices.forEach((backendService) => {
            // Find matching local config for connection logic
            const localConfig = MICROSOFT_SERVICES.find(s => s.id === backendService.id);

            rows.push({
                id: backendService.id,
                name: backendService.name || backendService.id,
                displayName: backendService.name,
                description: backendService.description,
                icon: backendService.icon,
                type: 'microsoft_service',
                connected: backendService.connected,
                email: backendService.email, // Email from backend
                connectedAt: backendService.connected_at, // Timestamp from backend
                capabilities: backendService.capabilities,
                service: localConfig, // Use local config for scopes and connection
            });
        });

        // Add other providers
        providers.forEach((provider) => {
            const connected = isProviderConnected(provider.name);
            const userIntegration = getUserIntegration(provider.name);

            rows.push({
                id: provider.id,
                name: provider.name,
                displayName: provider.display_name,
                description: `${provider.provider_type} integration`,
                icon: '🔌',
                type: 'provider',
                connected,
                email: userIntegration?.provider_metadata?.mail || userIntegration?.provider_metadata?.username || undefined,
                connectedAt: userIntegration?.consent_granted_at || undefined,
                capabilities: provider.capabilities,
                provider,
                userIntegration,
            });
        });

        return rows;
    };

    const tableData = buildTableData();

    // Define table columns
    const columns: LinearTableColumn<IntegrationRow>[] = [
        {
            key: 'service',
            label: 'Service',
            render: (row: IntegrationRow) => (
                <div className="flex items-center gap-3">
                    <span className="text-2xl">{row.icon}</span>
                    <div>
                        <div className="text-sm font-medium text-gray-900">
                            {row.displayName}
                        </div>
                        <div className="text-xs text-gray-500">
                            {row.description}
                        </div>
                    </div>
                </div>
            ),
        },
        {
            key: 'provider',
            label: 'Provider',
            render: (row: IntegrationRow) => (
                <div className="text-sm text-gray-700">
                    {row.type === 'microsoft_service' ? (
                        <span className="font-medium">Microsoft</span>
                    ) : (
                        <span className="capitalize">{row.name.replace(/_/g, ' ')}</span>
                    )}
                </div>
            ),
        },
        {
            key: 'capabilities',
            label: 'Features',
            render: (row: IntegrationRow) => (
                <div className="flex flex-wrap gap-1">
                    {row.capabilities && row.capabilities.length > 0 ? (
                        row.capabilities.map((cap: string) => (
                            <span
                                key={cap}
                                className="inline-flex items-center px-2 py-0.5 bg-gray-100 text-gray-700 text-xs rounded capitalize"
                            >
                                {cap}
                            </span>
                        ))
                    ) : (
                        <span className="text-xs text-gray-400">—</span>
                    )}
                </div>
            ),
        },
        {
            key: 'status',
            label: 'Status',
            render: (row: IntegrationRow) => (
                <div className="flex flex-col gap-1">
                    {row.connected ? (
                        <>
                            <Badge variant="success" className="w-fit flex items-center gap-1">
                                <CheckCircle2 className="w-3 h-3" />
                                Connected
                            </Badge>
                        </>
                    ) : (
                        <Badge variant="secondary" className="w-fit flex items-center gap-1">
                            <XCircle className="w-3 h-3" />
                            Not Connected
                        </Badge>
                    )}
                </div>
            ),
        },
    ];

    // Handle row actions
    const handleRowActions = (row: IntegrationRow) => {
        const isConnecting = connecting === row.id;
        const isDisconnecting = disconnecting === row.id;

        if (row.connected) {
            return (
                <div className="flex items-center gap-2">
                    {row.type === 'microsoft_service' && (row.service?.id === 'outlook' || row.service?.id === 'teams') && (
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleConfigureService(row.service!.id)}
                            className="h-8 text-xs"
                            disabled={isDisconnecting}
                        >
                            <Settings className="w-3 h-3 mr-1" />
                            Configure
                        </Button>
                    )}
                    <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                            if (row.type === 'microsoft_service' && row.service) {
                                handleDisconnectMicrosoftService(row.service);
                            } else if (row.type === 'provider' && row.provider) {
                                handleDisconnect(row.provider);
                            }
                        }}
                        disabled={isDisconnecting}
                        className="h-8 text-xs"
                    >
                        {isDisconnecting ? (
                            <>
                                <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                                Disconnecting...
                            </>
                        ) : (
                            'Disconnect'
                        )}
                    </Button>
                </div>
            );
        } else {
            return (
                <Button
                    size="sm"
                    onClick={() => {
                        if (row.type === 'microsoft_service' && row.service) {
                            handleConnectMicrosoftService(row.service);
                        } else if (row.type === 'provider' && row.provider) {
                            handleConnect(row.provider);
                        }
                    }}
                    disabled={isConnecting}
                    className="h-8 text-xs"
                >
                    {isConnecting ? (
                        <>
                            <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                            Connecting...
                        </>
                    ) : (
                        'Connect'
                    )}
                </Button>
            );
        }
    };

    if (loading) {
        return (
            <IQPanelView
                inputPlaceholder="Ask about integrations, connecting external systems, or API configurations..."
            >
                <div className="px-6 py-12 text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading integrations...</p>
                </div>
            </IQPanelView>
        );
    }

    return (
        <>
            <IQPanelView
                inputPlaceholder="Ask about integrations, connecting external systems, or API configurations..."
            >
                <LinearTable
                    data={tableData}
                    columns={columns}
                    searchFields={['displayName', 'description', 'name']}
                    searchPlaceholder="Search integrations..."
                    renderRowActions={handleRowActions}
                />
            </IQPanelView>

            {/* Send Test Email Dialog */}
            <SendTestEmailDialog
                open={isTestEmailDialogOpen}
                onOpenChange={setIsTestEmailDialogOpen}
            />

            {/* Send Test Teams Message Dialog */}
            <SendTestTeamsMessageDialog
                open={isTestTeamsMessageDialogOpen}
                onOpenChange={setIsTestTeamsMessageDialogOpen}
            />
        </>
    );
};

// No permission protection on the view itself - READ is public to all authenticated users
// Action permissions (CREATE/UPDATE/DELETE) are checked within the component
export const IntegrationsIQView = IntegrationsIQViewComponent;
