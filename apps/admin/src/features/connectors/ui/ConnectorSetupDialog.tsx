/**
 * Connector Setup Dialog
 * 
 * Modal for creating/configuring a new connector instance
 */

'use client';

import React, { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, Button, Input, Label, Textarea } from '@synteraiq/design-system';
import { Loader2, CheckCircle, XCircle } from 'lucide-react';
import { useMutateCreateConnection, useMutateTestConnection } from '../api';
import type { ConnectorDefinition } from '../model/types';

interface ConnectorSetupDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  connector: ConnectorDefinition | null;
  accountId: string;
  workspaceId?: string;
  onSuccess?: (instanceId: string) => void;
}

export function ConnectorSetupDialog({
  open,
  onOpenChange,
  connector,
  accountId,
  workspaceId,
  onSuccess,
}: ConnectorSetupDialogProps) {
  const [name, setName] = useState('');
  const [credentials, setCredentials] = useState<Record<string, string>>({});
  const [configuration, setConfiguration] = useState<Record<string, string>>({});
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);

  const createMutation = useMutateCreateConnection();
  const testMutation = useMutateTestConnection();

  React.useEffect(() => {
    if (open && connector) {
      setName(`${connector.name} Connection`);
      setCredentials({});
      
      // Initialize configuration with default values from schema
      const defaultConfig: Record<string, string> = {};
      if (connector.configuration_schema?.properties) {
        Object.entries(connector.configuration_schema.properties).forEach(([key, prop]: [string, any]) => {
          if (prop.default) {
            defaultConfig[key] = prop.default;
          }
        });
      }
      setConfiguration(defaultConfig);
      setTestResult(null);
    }
  }, [open, connector]);

  const handleCredentialChange = (key: string, value: string) => {
    setCredentials((prev) => ({ ...prev, [key]: value }));
  };

  const handleConfigurationChange = (key: string, value: string) => {
    setConfiguration((prev) => ({ ...prev, [key]: value }));
  };

  const handleTest = async () => {
    if (!connector) return;

    try {
      // First create the connection temporarily
      const tempConnection = await createMutation.mutateAsync({
        definition_slug: connector.slug,
        name: `${name} (Test)`,
        configuration,
        credentials,
        workspace_id: workspaceId,
      });

      // Test the connection
      const result = await testMutation.mutateAsync(tempConnection.id);
      setTestResult({
        success: result.success,
        message: result.message || (result.success ? 'Connection successful!' : 'Connection failed'),
      });
    } catch (error: any) {
      setTestResult({
        success: false,
        message: error.message || 'Failed to test connection',
      });
    }
  };

  const handleCreate = async () => {
    if (!connector) return;

    try {
      const instance = await createMutation.mutateAsync({
        definition_slug: connector.slug,
        name,
        configuration,
        credentials,
        workspace_id: workspaceId,
      });

      onSuccess?.(instance.id);
      onOpenChange(false);
    } catch (error) {
      console.error('Failed to create connection:', error);
    }
  };

  if (!connector) return null;

  const getCredentialFields = () => {
    // Parse from auth_type
    if (connector.auth_type === 'webhook') {
      return [];
    }
    if (connector.auth_type === 'api_key') {
      return [{ name: 'api_key', label: 'API Key', type: 'password', required: true }];
    }
    if (connector.auth_type === 'oauth2') {
      return [
        { name: 'client_id', label: 'Client ID', type: 'text', required: true },
        { name: 'client_secret', label: 'Client Secret', type: 'password', required: true },
      ];
    }
    if (connector.auth_type === 'basic') {
      return [
        { name: 'username', label: 'Username', type: 'text', required: true },
        { name: 'password', label: 'Password', type: 'password', required: true },
      ];
    }
    // For 'custom' or other types, use configuration_schema
    return [];
  };

  const getConfigurationFields = () => {
    // Parse from configuration_schema
    if (!connector.configuration_schema?.properties) return [];
    
    const schema = connector.configuration_schema;
    const requiredFields = schema.required || [];
    
    return Object.entries(schema.properties).map(([key, prop]: [string, any]) => ({
      name: key,
      label: prop.title || key,
      type: prop.format === 'password' ? 'password' : (prop.type === 'integer' ? 'number' : 'text'),
      required: requiredFields.includes(key),
      description: prop.description,
      default: prop.default,
      isUrl: key.includes('url') || prop.format === 'uri',
    }));
  };

  const credentialFields = getCredentialFields();
  const configurationFields = getConfigurationFields();
  
  const isValid = name.trim() && 
    credentialFields.every((field) => credentials[field.name]?.trim()) &&
    configurationFields.filter(f => f.required).every((field) => configuration[field.name]?.trim());

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Setup {connector.name}</DialogTitle>
          <DialogDescription>
            Configure your connection to {connector.provider}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4 overflow-y-auto flex-1">
          {/* Connection Name */}
          <div className="space-y-2">
            <Label htmlFor="name">Connection Name</Label>
            <Input
              id="name"
              placeholder="My Slack Workspace"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          {/* Configuration Fields (from schema) */}
          {configurationFields.map((field) => (
            <div key={field.name} className="space-y-2">
              <Label htmlFor={field.name}>
                {field.label}
                {field.required && <span className="text-destructive ml-1">*</span>}
              </Label>
              {field.description && (
                <p className="text-xs text-muted-foreground">{field.description}</p>
              )}
              {field.isUrl ? (
                <Textarea
                  id={field.name}
                  placeholder={
                    field.name === 'webhook_url'
                      ? 'https://hooks.slack.com/services/...'
                      : `Enter ${field.label.toLowerCase()}`
                  }
                  value={configuration[field.name] || field.default || ''}
                  onChange={(e) => handleConfigurationChange(field.name, e.target.value)}
                  rows={3}
                />
              ) : (
                <Input
                  id={field.name}
                  type={field.type}
                  placeholder={`Enter ${field.label.toLowerCase()}`}
                  value={configuration[field.name] || field.default || ''}
                  onChange={(e) => handleConfigurationChange(field.name, e.target.value)}
                />
              )}
            </div>
          ))}

          {/* Credential Fields (for standard auth types) */}
          {credentialFields.map((field) => (
            <div key={field.name} className="space-y-2">
              <Label htmlFor={field.name}>
                {field.label}
                {field.required && <span className="text-destructive ml-1">*</span>}
              </Label>
              <Input
                id={field.name}
                type={field.type}
                placeholder={`Enter ${field.label.toLowerCase()}`}
                value={credentials[field.name] || ''}
                onChange={(e) => handleCredentialChange(field.name, e.target.value)}
              />
            </div>
          ))}

          {/* Test Result */}
          {testResult && (
            <div
              className={`p-3 rounded-lg border flex items-start gap-2 ${
                testResult.success
                  ? 'bg-green-50 border-green-200 text-green-800'
                  : 'bg-red-50 border-red-200 text-red-800'
              }`}
            >
              {testResult.success ? (
                <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              )}
              <div>
                <p className="font-medium">{testResult.success ? 'Success!' : 'Failed'}</p>
                <p className="text-sm">{testResult.message}</p>
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={createMutation.isPending}>
            Cancel
          </Button>
          <Button
            variant="secondary"
            onClick={handleTest}
            disabled={!isValid || testMutation.isPending}
          >
            {testMutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Testing...
              </>
            ) : (
              'Test Connection'
            )}
          </Button>
          <Button onClick={handleCreate} disabled={!isValid || createMutation.isPending}>
            {createMutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Creating...
              </>
            ) : (
              'Create Connection'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

