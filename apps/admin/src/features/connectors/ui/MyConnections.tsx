/**
 * My Connections Component
 * 
 * Manage installed connector instances
 */

'use client';

import React, { useState } from 'react';
import { useFetchConnectorInstances } from '../api';
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Badge, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@synteraiq/design-system';
import { Loader2, MoreVertical, Play, TestTube, Trash2, Settings, CheckCircle, XCircle, Clock, Plug } from 'lucide-react';
import { ActionExecutorDialog } from './ActionExecutorDialog';
import type { ConnectorInstance } from '../model/types';

interface MyConnectionsProps {
  accountId: string;
  workspaceId?: string;
  onConfigureConnection?: (instance: ConnectorInstance) => void;
  onDeleteConnection?: (instance: ConnectorInstance) => void;
}

export function MyConnections({
  accountId,
  workspaceId,
  onConfigureConnection,
  onDeleteConnection,
}: MyConnectionsProps) {
  const { data: instances, isLoading } = useFetchConnectorInstances(accountId, workspaceId);
  const [selectedInstance, setSelectedInstance] = useState<ConnectorInstance | null>(null);
  const [actionDialogOpen, setActionDialogOpen] = useState(false);

  const handleExecuteActions = (instance: ConnectorInstance) => {
    setSelectedInstance(instance);
    setActionDialogOpen(true);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'error':
        return <XCircle className="w-4 h-4 text-red-600" />;
      default:
        return <Clock className="w-4 h-4 text-gray-400" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge variant="default" className="bg-green-100 text-green-800">Active</Badge>;
      case 'error':
        return <Badge variant="destructive">Error</Badge>;
      default:
        return <Badge variant="secondary">Pending</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!instances || instances.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground mb-4">No connections configured yet</p>
        <Button onClick={() => window.location.href = '/connectors/marketplace'}>
          Browse Connectors
        </Button>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">My Connections</h1>
            <p className="text-muted-foreground mt-2">
              Manage your configured integrations
            </p>
          </div>
          <Button onClick={() => window.location.href = '/connectors/marketplace'}>
            Add Connection
          </Button>
        </div>

        {/* Connections Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {instances.map((instance) => (
            <Card key={instance.id} className="relative overflow-hidden">
              <CardHeader className="pb-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    {/* Icon */}
                    <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                      {instance.definition?.icon ? (
                        <span className="text-2xl">{instance.definition.icon}</span>
                      ) : (
                        <Plug className="w-6 h-6 text-primary" />
                      )}
                    </div>
                    
                    {/* Title and Description */}
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-base font-semibold truncate">
                        {instance.name}
                      </CardTitle>
                      <CardDescription className="text-sm mt-1">
                        {instance.definition?.name || 'Connector'}
                      </CardDescription>
                    </div>
                  </div>

                  {/* Actions Menu */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0 flex-shrink-0">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleExecuteActions(instance)}>
                        <Play className="w-4 h-4 mr-2" />
                        Execute Actions
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => onConfigureConnection?.(instance)}>
                        <Settings className="w-4 h-4 mr-2" />
                        Configure
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-destructive"
                        onClick={() => onDeleteConnection?.(instance)}
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardHeader>

              <CardContent className="pt-0">
                <div className="space-y-3">
                  {/* Status */}
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Status</span>
                    <div className="flex items-center gap-2">
                      {getStatusIcon(instance.status)}
                      {getStatusBadge(instance.status)}
                    </div>
                  </div>

                  {/* Last Sync */}
                  {instance.last_sync_at && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Last Sync</span>
                      <span className="text-sm">
                        {new Date(instance.last_sync_at).toLocaleDateString()}
                      </span>
                    </div>
                  )}

                  {/* Category */}
                  {instance.definition?.category && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Category</span>
                      <Badge variant="outline" className="text-xs">
                        {instance.definition.category}
                      </Badge>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="pt-3 border-t">
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full"
                      onClick={() => handleExecuteActions(instance)}
                    >
                      <Play className="w-4 h-4 mr-2" />
                      Run Action
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Action Executor Dialog */}
      <ActionExecutorDialog
        open={actionDialogOpen}
        onOpenChange={setActionDialogOpen}
        instance={selectedInstance}
      />
    </>
  );
}

