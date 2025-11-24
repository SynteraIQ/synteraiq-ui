/**
 * Platform Integrations
 *
 * Azure, Microsoft, Outlook, Teams integrations
 */

// Services
export * from './services/azure-auth-service';
export * from './services/azure-backend-api';
export * from './services/integrations-api-service';
export * from './services/microsoft-services-api';
export * from './services/outlook-api-service';
export * from './services/outlook-connection-service';
export * from './services/teams-api-service';

// Hooks
export { useAzureAuth } from './hooks/useAzureAuth';

// Provider
export { AzureAuthProvider } from './AzureAuthProvider';

// UI Components
export { IntegrationProviderCard } from './ui/IntegrationProviderCard';
export { MicrosoftServiceCard } from './ui/MicrosoftServiceCard';
export { OutlookIntegrationCard } from './ui/OutlookIntegrationCard';
export { SendTestEmailDialog } from './ui/SendTestEmailDialog';
export { SendTestTeamsMessageDialog } from './ui/SendTestTeamsMessageDialog';
