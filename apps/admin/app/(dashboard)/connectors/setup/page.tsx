/**
 * Connector Setup Page
 * Configure and connect to external services
 */

'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { Button, Card, Input, Label } from '@synteraiq/design-system';
import { ArrowLeft, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useFetchConnectorDefinitions } from '@/src/features/connectors/api/use-fetch-connector-definitions';

function ConnectorSetupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const connectorSlug = searchParams.get('connector');
  
  const { data: definitions, isLoading } = useFetchConnectorDefinitions();
  const [connector, setConnector] = useState<any>(null);
  const [configuration, setConfiguration] = useState<Record<string, string>>({});
  const [credentials, setCredentials] = useState<Record<string, string>>({});
  const [connectionName, setConnectionName] = useState('');
  const [testing, setTesting] = useState(false);
  const [creating, setCreating] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);

  useEffect(() => {
    if (definitions && connectorSlug) {
      const found = definitions.find((d: any) => d.slug === connectorSlug);
      if (found) {
        setConnector(found);
        setConnectionName(`${found.name} Connection`);
        
        // Initialize configuration with defaults
        if (found.configuration_schema?.properties) {
          const defaults: Record<string, string> = {};
          Object.entries(found.configuration_schema.properties).forEach(([key, prop]: [string, any]) => {
            if (prop.default) {
              defaults[key] = prop.default;
            }
          });
          setConfiguration(defaults);
        }
      }
    }
  }, [definitions, connectorSlug]);

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    
    try {
      // TODO: Call test connection API
      await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate API call
      setTestResult({
        success: true,
        message: 'Connection successful!'
      });
    } catch (error) {
      setTestResult({
        success: false,
        message: 'Connection failed. Please check your credentials.'
      });
    } finally {
      setTesting(false);
    }
  };

  const handleCreate = async () => {
    setCreating(true);
    
    try {
      // TODO: Call create connector instance API
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API call
      
      // Redirect to connections page
      router.push('/connectors/connections?success=true');
    } catch (error) {
      console.error('Failed to create connector:', error);
    } finally {
      setCreating(false);
    }
  };

  const getConfigFields = () => {
    if (!connector?.configuration_schema?.properties) return [];
    return Object.entries(connector.configuration_schema.properties).map(([key, prop]: [string, any]) => ({
      key,
      ...prop
    }));
  };

  const getCredentialFields = () => {
    if (!connector?.credentials_schema?.properties) return [];
    return Object.entries(connector.credentials_schema.properties).map(([key, prop]: [string, any]) => ({
      key,
      ...prop
    }));
  };

  const isValid = () => {
    if (!connectionName.trim()) return false;
    
    // Check required config fields
    const configFields = getConfigFields();
    for (const field of configFields) {
      if (field.required && !configuration[field.key]) {
        return false;
      }
    }
    
    // Check required credential fields
    const credFields = getCredentialFields();
    for (const field of credFields) {
      if (field.required && !credentials[field.key]) {
        return false;
      }
    }
    
    return true;
  };

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-12 text-center">
        <Loader2 className="w-8 h-8 animate-spin mx-auto text-gray-400 mb-4" />
        <p className="text-gray-600">Loading connector...</p>
      </div>
    );
  }

  if (!connector) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-12 text-center">
        <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Connector not found</h2>
        <p className="text-gray-600 mb-6">The requested connector could not be found.</p>
        <Button variant="outline" asChild>
          <Link href="/connectors">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Connectors
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-8">
      {/* Header */}
      <div className="mb-8">
        <Link
          href="/connectors"
          className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back to Connectors
        </Link>
        
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-lg bg-white border-2 border-gray-200 flex items-center justify-center text-3xl">
            {connector.icon || '🔌'}
          </div>
          <div>
            <h1 className="text-3xl font-semibold text-gray-900">
              Connect to {connector.name}
            </h1>
            <p className="text-gray-600 mt-1">
              {connector.description}
            </p>
          </div>
        </div>
      </div>

      {/* Setup Form */}
      <Card className="p-6">
        <div className="space-y-6">
          {/* Connection Name */}
          <div>
            <Label htmlFor="name">Connection Name *</Label>
            <Input
              id="name"
              type="text"
              value={connectionName}
              onChange={(e) => setConnectionName(e.target.value)}
              placeholder={`My ${connector.name} Connection`}
              className="mt-1"
            />
            <p className="text-xs text-gray-500 mt-1">
              Give this connection a memorable name
            </p>
          </div>

          {/* Configuration Fields */}
          {getConfigFields().length > 0 && (
            <>
              <div className="border-t pt-6">
                <h3 className="font-semibold text-gray-900 mb-4">Configuration</h3>
                <div className="space-y-4">
                  {getConfigFields().map((field) => (
                    <div key={field.key}>
                      <Label htmlFor={field.key}>
                        {field.title || field.key} {field.required && '*'}
                      </Label>
                      {field.enum ? (
                        <select
                          id={field.key}
                          value={configuration[field.key] || ''}
                          onChange={(e) => setConfiguration({
                            ...configuration,
                            [field.key]: e.target.value
                          })}
                          className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                          <option value="">Select...</option>
                          {field.enum.map((option: string) => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <Input
                          id={field.key}
                          type="text"
                          value={configuration[field.key] || ''}
                          onChange={(e) => setConfiguration({
                            ...configuration,
                            [field.key]: e.target.value
                          })}
                          placeholder={field.description}
                          className="mt-1"
                        />
                      )}
                      {field.description && (
                        <p className="text-xs text-gray-500 mt-1">
                          {field.description}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Credentials Fields */}
          {getCredentialFields().length > 0 && (
            <>
              <div className="border-t pt-6">
                <h3 className="font-semibold text-gray-900 mb-4">Credentials</h3>
                <div className="space-y-4">
                  {getCredentialFields().map((field) => (
                    <div key={field.key}>
                      <Label htmlFor={field.key}>
                        {field.title || field.key} {field.required && '*'}
                      </Label>
                      <Input
                        id={field.key}
                        type={field.secret ? 'password' : 'text'}
                        value={credentials[field.key] || ''}
                        onChange={(e) => setCredentials({
                          ...credentials,
                          [field.key]: e.target.value
                        })}
                        placeholder={field.description}
                        className="mt-1"
                      />
                      {field.description && (
                        <p className="text-xs text-gray-500 mt-1">
                          {field.description}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Test Result */}
          {testResult && (
            <div className={`p-4 rounded-lg border ${
              testResult.success
                ? 'bg-green-50 border-green-200'
                : 'bg-red-50 border-red-200'
            }`}>
              <div className="flex items-center gap-2">
                {testResult.success ? (
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-red-600" />
                )}
                <span className={testResult.success ? 'text-green-900' : 'text-red-900'}>
                  {testResult.message}
                </span>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4 border-t">
            <Button
              variant="outline"
              onClick={handleTest}
              disabled={!isValid() || testing || creating}
              className="flex-1"
            >
              {testing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Testing...
                </>
              ) : (
                'Test Connection'
              )}
            </Button>
            
            <Button
              onClick={handleCreate}
              disabled={!isValid() || !testResult?.success || creating}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
            >
              {creating ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Creating...
                </>
              ) : (
                'Create Connection'
              )}
            </Button>
          </div>

          <p className="text-xs text-gray-500 text-center">
            Test your connection before creating to ensure everything is configured correctly
          </p>
        </div>
      </Card>

      {/* Help Section */}
      <Card className="mt-6 p-6 bg-gray-50 border-gray-200">
        <h3 className="font-semibold text-gray-900 mb-2">Need help?</h3>
        <p className="text-sm text-gray-600 mb-3">
          Check the documentation for detailed setup instructions and troubleshooting tips.
        </p>
        <Button variant="outline" size="sm" asChild>
          <a 
            href={connector.documentation_url || '#'} 
            target="_blank" 
            rel="noopener noreferrer"
          >
            View Documentation
          </a>
        </Button>
      </Card>
    </div>
  );
}

export default function ConnectorSetupPage() {
  return (
    <Suspense fallback={
      <div className="max-w-3xl mx-auto px-6 py-12 text-center">
        <Loader2 className="w-8 h-8 animate-spin mx-auto text-gray-400 mb-4" />
        <p className="text-gray-600">Loading...</p>
      </div>
    }>
      <ConnectorSetupForm />
    </Suspense>
  );
}

