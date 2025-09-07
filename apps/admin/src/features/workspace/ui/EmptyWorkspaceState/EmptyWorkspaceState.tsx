'use client';

import React from 'react';
import { Button, Card } from '@synteraiq/design-system';
import { Plus, Briefcase, Rocket, ChevronRight } from 'lucide-react';

interface EmptyWorkspaceStateProps {
  onCreateWorkspace?: () => void;
  userName?: string;
}

export function EmptyWorkspaceState({ onCreateWorkspace, userName = 'there' }: EmptyWorkspaceStateProps) {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="max-w-2xl w-full">
        <Card className="p-8 text-center space-y-6">
          {/* Icon */}
          <div className="flex justify-center">
            <div className="p-4 bg-primary/10 rounded-full">
              <Briefcase className="h-8 w-8 text-primary" />
            </div>
          </div>

          {/* Welcome Message */}
          <div className="space-y-2">
            <h2 className="text-2xl font-semibold text-foreground">
              Welcome to SynteraIQ, {userName}!
            </h2>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              Your account is ready. Create your first workspace to start using intelligent automation and AI-powered tools.
            </p>
          </div>

          {/* What are workspaces */}
          <div className="bg-muted/30 rounded-lg p-4 text-left max-w-md mx-auto">
            <h3 className="text-sm font-medium text-foreground mb-2">What are workspaces?</h3>
            <ul className="space-y-1.5 text-xs text-muted-foreground">
              <li className="flex items-start gap-2">
                <span className="text-primary mt-0.5">•</span>
                <span>Organized environments for different departments or projects</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary mt-0.5">•</span>
                <span>Each workspace can have its own AI capabilities (iQs)</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary mt-0.5">•</span>
                <span>Separate data, workflows, and permissions per workspace</span>
              </li>
            </ul>
          </div>

          {/* Available Domains Preview */}
          <div className="space-y-3">
            <p className="text-xs text-muted-foreground">Choose from these intelligent modules:</p>
            <div className="grid grid-cols-2 gap-3 max-w-md mx-auto">
              <div className="flex items-center gap-2 p-3 rounded-lg border border-border bg-card">
                <div className="p-1.5 bg-primary/10 rounded">
                  <Rocket className="h-4 w-4 text-primary" />
                </div>
                <div className="text-left">
                  <p className="text-xs font-medium text-foreground">EngineeringIQ</p>
                  <p className="text-xs text-muted-foreground">DevOps & Tech</p>
                </div>
              </div>
              <div className="flex items-center gap-2 p-3 rounded-lg border border-border bg-card">
                <div className="p-1.5 bg-primary/10 rounded">
                  <Briefcase className="h-4 w-4 text-primary" />
                </div>
                <div className="text-left">
                  <p className="text-xs font-medium text-foreground">FinanceIQ</p>
                  <p className="text-xs text-muted-foreground">Budgets & CapEx</p>
                </div>
              </div>
            </div>
          </div>

          {/* CTA Button */}
          <div className="pt-2">
            <Button 
              onClick={onCreateWorkspace}
              size="lg"
              className="min-w-[200px]"
            >
              <Plus className="h-4 w-4 mr-2" />
              Create Your First Workspace
              <ChevronRight className="h-4 w-4 ml-2" />
            </Button>
          </div>

          {/* Skip Option */}
          <p className="text-xs text-muted-foreground">
            Not ready yet? You can explore the platform and create a workspace later from Settings.
          </p>
        </Card>
      </div>
    </div>
  );
}