'use client';

import React from 'react';
import { Button, Card } from '@synteraiq/design-system';
import { Plus, Briefcase } from 'lucide-react';
import { useWorkspaceTerminology } from '@/src/features/platform/workspace/hooks/useWorkspaceTerminology';

interface EmptyWorkspaceStateProps {
  onCreateWorkspace?: () => void;
  userName?: string;
}

export function EmptyWorkspaceState({ onCreateWorkspace, userName = 'there' }: EmptyWorkspaceStateProps) {
  const { workspaceSingular, workspacePluralLower } = useWorkspaceTerminology();
  
  return (
    <div className="min-h-[50vh] flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        <Card className="p-6 text-center space-y-4">
          {/* Icon */}
          <div className="flex justify-center">
            <div className="p-3 bg-primary/10 rounded-full">
              <Briefcase className="h-6 w-6 text-primary" />
            </div>
          </div>

          {/* Welcome Message */}
          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-foreground">
              No {workspacePluralLower} Yet
            </h2>
            <p className="text-xs text-muted-foreground">
              Create your first {workspacePluralLower} to get started
            </p>
          </div>

          {/* CTA Button */}
          <div>
            <Button 
              onClick={() => onCreateWorkspace?.()}
              size="sm"
              className="min-w-[160px]"
            >
              <Plus className="h-4 w-4 mr-1.5" />
              New {workspaceSingular}
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}