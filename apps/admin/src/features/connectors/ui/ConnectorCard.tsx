/**
 * Connector Card Component
 * 
 * Displays a single connector in the marketplace
 */

'use client';

import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Badge, Button } from '@synteraiq/design-system';
import { Plug, Check } from 'lucide-react';
import type { ConnectorDefinition } from '../model/types';

interface ConnectorCardProps {
  connector: ConnectorDefinition;
  isInstalled?: boolean;
  onConnect?: (connector: ConnectorDefinition) => void;
  onConfigure?: (connector: ConnectorDefinition) => void;
}

export function ConnectorCard({ 
  connector, 
  isInstalled = false, 
  onConnect, 
  onConfigure 
}: ConnectorCardProps) {
  const handleClick = () => {
    if (isInstalled && onConfigure) {
      onConfigure(connector);
    } else if (!isInstalled && onConnect) {
      onConnect(connector);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-500/10 text-green-700 dark:text-green-400';
      case 'beta':
        return 'bg-blue-500/10 text-blue-700 dark:text-blue-400';
      case 'deprecated':
        return 'bg-gray-500/10 text-gray-700 dark:text-gray-400';
      default:
        return 'bg-gray-500/10 text-gray-700';
    }
  };

  const getAuthTypeLabel = (authType: string) => {
    switch (authType) {
      case 'oauth2':
        return 'OAuth 2.0';
      case 'api_key':
        return 'API Key';
      case 'basic':
        return 'Basic Auth';
      case 'jwt':
        return 'JWT';
      default:
        return authType;
    }
  };

  return (
    <Card className="hover:shadow-lg transition-all duration-200 hover:border-primary/50 relative">
      {isInstalled && (
        <div className="absolute top-3 right-3">
          <Badge variant="default" className="bg-green-500/10 text-green-700">
            <Check className="w-3 h-3 mr-1" />
            Installed
          </Badge>
        </div>
      )}
      
      <CardHeader>
        <div className="flex items-start space-x-4">
          <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
            <Plug className="w-6 h-6 text-primary" />
          </div>
          
          <div className="flex-1">
            <CardTitle className="text-lg">{connector.name}</CardTitle>
            <CardDescription className="text-sm mt-1">
              {connector.provider}
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground line-clamp-2">
          {connector.description}
        </p>
        
        <div className="flex flex-wrap gap-2">
          <Badge variant="outline" className={getStatusColor(connector.status)}>
            {connector.status}
          </Badge>
          <Badge variant="outline">
            {connector.category}
          </Badge>
          <Badge variant="outline">
            {getAuthTypeLabel(connector.auth_type)}
          </Badge>
        </div>
        
        <div className="text-xs text-muted-foreground space-y-1">
          <div className="flex justify-between">
            <span>Actions:</span>
            <span className="font-medium">{connector.capabilities.actions.length}</span>
          </div>
          {connector.capabilities.triggers.length > 0 && (
            <div className="flex justify-between">
              <span>Triggers:</span>
              <span className="font-medium">{connector.capabilities.triggers.length}</span>
            </div>
          )}
        </div>
        <div className="flex justify-between items-center pt-4 border-t mt-4">
          <div className="text-xs text-muted-foreground">
            v{connector.version}
          </div>
          <Button
            size="sm"
            variant={isInstalled ? "outline" : "default"}
            onClick={handleClick}
          >
            {isInstalled ? 'Configure' : 'Connect'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

