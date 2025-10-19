/**
 * Connector System Types
 * 
 * Types for the connector marketplace and management system
 */

export type ConnectorAuthType = 'oauth2' | 'api_key' | 'basic' | 'jwt' | 'custom';
export type ConnectorCategory = 'CRM' | 'ERP' | 'Cloud Storage' | 'Communication' | 'Database' | 'Analytics' | 'Project Management' | 'Other';
export type ConnectorStatus = 'active' | 'beta' | 'deprecated';
export type ConnectionStatus = 'active' | 'error' | 'disabled';

export interface ConnectorActionParameter {
  name: string;
  type: string;
  description?: string;
  required: boolean;
  default?: any;
}

export interface ConnectorAction {
  id: string;
  name: string;
  description: string;
  parameters: ConnectorActionParameter[];
}

export interface ConnectorCapabilities {
  actions: string[];
  triggers: string[];
  sync_modes: string[];
}

export interface ConnectorDefinition {
  id: string;
  name: string;
  slug: string;
  provider: string;
  category: ConnectorCategory;
  description: string;
  icon: string;
  version: string;
  auth_type: ConnectorAuthType;
  capabilities: ConnectorCapabilities;
  configuration_schema: {
    type: string;
    properties: Record<string, any>;
    required?: string[];
  };
  rate_limits: Record<string, number>;
  documentation_url?: string;
  status: ConnectorStatus;
  created_by_syntera: boolean;
  created_at: string;
  updated_at: string;
}

export interface ConnectorInstance {
  id: string;
  connector_definition_id: string;
  account_id: string;
  workspace_id?: string;
  name: string;
  configuration: Record<string, any>;
  status: ConnectionStatus;
  last_sync_at?: string;
  last_error?: string;
  error_count?: number;
  metadata?: Record<string, any>;
  created_by: string;
  created_at: string;
  updated_at: string;
  
  // Populated fields (from backend)
  definition?: ConnectorDefinition;
  connector?: ConnectorDefinition; // Alias for compatibility
}

export interface ConnectorSyncLog {
  id: string;
  connector_instance_id: string;
  sync_type: 'full' | 'incremental' | 'webhook';
  direction: 'inbound' | 'outbound' | 'bidirectional';
  status: 'running' | 'success' | 'failed';
  records_processed: number;
  records_failed: number;
  started_at: string;
  completed_at?: string;
  duration_ms?: number;
  error_details?: Record<string, any>;
  summary: Record<string, any>;
}

export interface CreateConnectionRequest {
  connector_slug: string;
  name: string;
  configuration?: Record<string, any>;
  credentials: Record<string, any>;
  workspace_id?: string;
}

export interface UpdateConnectionRequest {
  name?: string;
  configuration?: Record<string, any>;
  status?: ConnectionStatus;
}

export interface ExecuteActionRequest {
  action_id: string;
  parameters: Record<string, any>;
}

export interface ExecuteActionResponse {
  success: boolean;
  message?: string;
  data?: any;
  error?: string;
  executed_at?: string;
}

// UI-specific types
export interface ConnectorCardProps {
  connector: ConnectorDefinition;
  isInstalled?: boolean;
  onConnect?: (connector: ConnectorDefinition) => void;
  onConfigure?: (connector: ConnectorDefinition) => void;
}

export interface ConnectionListItem extends ConnectorInstance {
  connector_name: string;
  connector_icon: string;
  connector_provider: string;
}

