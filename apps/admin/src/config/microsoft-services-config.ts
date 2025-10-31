/**
 * Microsoft Services Configuration
 * 
 * Individual Microsoft 365 services that can be connected separately
 * Each service has its own scopes and capabilities
 */

export interface MicrosoftService {
  id: string;
  name: string;
  displayName: string;
  description: string;
  icon: string;
  scopes: string[];
  capabilities: string[];
  color: string; // For UI theming
}

/**
 * Individual Microsoft services
 * Users can connect to each service independently
 */
export const MICROSOFT_SERVICES: MicrosoftService[] = [
  {
    id: 'outlook',
    name: 'outlook',
    displayName: 'Outlook',
    description: 'Send and receive emails, manage calendar and contacts',
    icon: '📧',
    scopes: ['User.Read', 'Mail.Read', 'Mail.ReadWrite', 'Mail.Send', 'Calendars.Read', 'Calendars.ReadWrite', 'offline_access'],
    capabilities: ['email', 'calendar', 'contacts'],
    color: 'blue',
  },
  {
    id: 'onedrive',
    name: 'onedrive',
    displayName: 'OneDrive',
    description: 'Access and manage your files in OneDrive',
    icon: '☁️',
    scopes: ['User.Read', 'Files.Read', 'Files.ReadWrite', 'Files.Read.All', 'Files.ReadWrite.All', 'offline_access'],
    capabilities: ['files', 'storage'],
    color: 'sky',
  },
  {
    id: 'teams',
    name: 'teams',
    displayName: 'Microsoft Teams',
    description: 'Access Teams channels, messages, and collaboration',
    icon: '👥',
    scopes: ['User.Read', 'User.Read.All', 'Team.ReadBasic.All', 'Channel.ReadBasic.All', 'ChannelMessage.Read.All', 'ChannelMessage.Send', 'Chat.ReadWrite', 'Chat.Read', 'offline_access'],
    capabilities: ['messaging', 'collaboration'],
    color: 'purple',
  },
  {
    id: 'sharepoint',
    name: 'sharepoint',
    displayName: 'SharePoint',
    description: 'Access SharePoint sites and documents',
    icon: '📚',
    scopes: ['User.Read', 'Sites.Read.All', 'Sites.ReadWrite.All', 'offline_access'],
    capabilities: ['documents', 'sites'],
    color: 'teal',
  },
];

/**
 * Get service configuration by ID
 */
export function getMicrosoftService(serviceId: string): MicrosoftService | undefined {
  return MICROSOFT_SERVICES.find(service => service.id === serviceId);
}

/**
 * Get service configuration by name
 */
export function getMicrosoftServiceByName(serviceName: string): MicrosoftService | undefined {
  return MICROSOFT_SERVICES.find(service => service.name === serviceName);
}

/**
 * Check if a service ID is a Microsoft service
 */
export function isMicrosoftService(serviceId: string): boolean {
  return MICROSOFT_SERVICES.some(service => service.id === serviceId);
}

/**
 * Get all Microsoft service IDs
 */
export function getAllMicrosoftServiceIds(): string[] {
  return MICROSOFT_SERVICES.map(service => service.id);
}

