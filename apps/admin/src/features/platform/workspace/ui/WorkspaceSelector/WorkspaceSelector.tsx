'use client';

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, Button, Card, PlaybookIcon } from '@synteraiq/design-system';
import { ArrowRight } from 'lucide-react';
import { useWorkspaceTerminology } from '@/src/features/platform/workspace/hooks/useWorkspaceTerminology';

interface Workspace {
  id: string;
  name: string;
  slug: string;
  description?: string;
}

interface WorkspaceSelectorProps {
  open: boolean;
  onClose: () => void;
  playbookName: string;
  workspaces: Workspace[];
  onSelectWorkspace: (workspace: Workspace) => void;
  loading?: boolean;
}

export function WorkspaceSelector({
  open,
  onClose,
  playbookName,
  workspaces,
  onSelectWorkspace,
  loading = false
}: WorkspaceSelectorProps) {
  const { workspaceSingular, workspacePlural } = useWorkspaceTerminology();

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Select {workspaceSingular}</DialogTitle>
          <DialogDescription>
            Choose a {workspaceSingular.toLowerCase()} to open <strong>{playbookName}</strong>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 mt-4">
          {loading ? (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="p-4 animate-pulse">
                  <div className="h-4 bg-muted rounded w-3/4 mb-2" />
                  <div className="h-3 bg-muted rounded w-full" />
                </Card>
              ))}
            </div>
          ) : workspaces.length === 0 ? (
            <Card className="p-6 text-center">
              <PlaybookIcon name="building-2" className="h-8 w-8 mx-auto mb-3 text-muted-foreground/50" />
              <p className="text-sm text-muted-foreground mb-4">
                <strong>{playbookName}</strong> is not enabled in any {workspacePlural.toLowerCase()} yet.
              </p>
              <Button variant="outline" size="sm" onClick={onClose}>
                Close
              </Button>
            </Card>
          ) : (
            workspaces.map((workspace) => (
              <Card
                key={workspace.id}
                className="p-4 hover:border-primary cursor-pointer transition-colors"
                onClick={() => onSelectWorkspace(workspace)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-start gap-3 flex-1">
                    <PlaybookIcon name="building-2" className="h-4 w-4 text-muted-foreground mt-0.5" />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-medium text-foreground mb-1">
                        {workspace.name}
                      </h4>
                      {workspace.description && (
                        <p className="text-xs text-muted-foreground line-clamp-1">
                          {workspace.description}
                        </p>
                      )}
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                </div>
              </Card>
            ))
          )}
        </div>

        {workspaces.length > 0 && (
          <div className="mt-4 pt-4 border-t">
            <Button variant="outline" size="sm" onClick={onClose} className="w-full">
              Cancel
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

