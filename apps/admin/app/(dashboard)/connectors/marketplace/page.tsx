/**
 * Connector Marketplace Page
 */

'use client';

import React, { useState } from 'react';
import { ConnectorMarketplace, ConnectorSetupDialog } from '@/src/features/connectors/ui';
import type { ConnectorDefinition } from '@/src/features/connectors/model/types';
import { useAuth } from '@/src/providers/AuthContext';
import { toast } from 'sonner';

export default function ConnectorMarketplacePage() {
  const { user } = useAuth();
  const [selectedConnector, setSelectedConnector] = useState<ConnectorDefinition | null>(null);
  const [setupDialogOpen, setSetupDialogOpen] = useState(false);

  const handleConnectConnector = (connector: ConnectorDefinition) => {
    setSelectedConnector(connector);
    setSetupDialogOpen(true);
  };

  const handleSetupSuccess = (instanceId: string) => {
    toast.success('Connection created successfully!', {
      description: 'Your connector is now ready to use.',
    });
    
    // Optionally redirect to connections page
    setTimeout(() => {
      window.location.href = '/connectors/connections';
    }, 1500);
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">Please log in to access connectors</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <ConnectorMarketplace
        accountId={user.account_id}
        workspaceId={user.workspace_id}
        onConnectConnector={handleConnectConnector}
        onConfigureConnector={handleConnectConnector}
      />

      <ConnectorSetupDialog
        open={setupDialogOpen}
        onOpenChange={setSetupDialogOpen}
        connector={selectedConnector}
        accountId={user.account_id}
        workspaceId={user.workspace_id}
        onSuccess={handleSetupSuccess}
      />
    </div>
  );
}

