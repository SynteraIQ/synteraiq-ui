/**
 * My Connections Page
 */

'use client';

import React, { useState } from 'react';
import { MyConnections } from '@/src/features/connectors/ui';
import type { ConnectorInstance } from '@/src/features/connectors/model/types';
import { useAuth } from '@/src/providers/AuthContext';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, Button } from '@synteraiq/design-system';
import { toast } from 'sonner';
import { apiClient } from '@/src/utils/api-client';

export default function MyConnectionsPage() {
  const { user } = useAuth();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [instanceToDelete, setInstanceToDelete] = useState<ConnectorInstance | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDeleteConnection = (instance: ConnectorInstance) => {
    setInstanceToDelete(instance);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!instanceToDelete) return;

    setIsDeleting(true);
    try {
      await apiClient.delete(`/connectors/instances/${instanceToDelete.id}`);
      
      toast.success('Connection deleted', {
        description: `${instanceToDelete.name} has been removed.`,
      });
      
      setDeleteDialogOpen(false);
      setInstanceToDelete(null);
      
      // Refresh the page
      window.location.reload();
    } catch (error: any) {
      toast.error('Failed to delete connection', {
        description: error.message || 'An error occurred',
      });
    } finally {
      setIsDeleting(false);
    }
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">Please log in to access your connections</p>
      </div>
    );
  }

  return (
    <>
      <div className="container mx-auto p-6">
        <MyConnections
          accountId={user.account_id}
          workspaceId={user.workspace_id}
          onDeleteConnection={handleDeleteConnection}
        />
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Connection</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{instanceToDelete?.name}"? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button 
              variant="outline" 
              onClick={() => setDeleteDialogOpen(false)}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleConfirmDelete}
              disabled={isDeleting}
            >
              {isDeleting ? 'Deleting...' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

