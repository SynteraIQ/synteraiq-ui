/**
 * Action Executor Dialog
 * 
 * Execute actions on a connector instance
 */

'use client';

import React, { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, Button, Input, Label, Textarea, Card, CardContent, CardDescription, CardHeader, CardTitle } from '@synteraiq/design-system';
import { Loader2, Play, CheckCircle, XCircle } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/src/utils/api-client';
import { useMutateExecuteAction } from '../api';
import type { ConnectorInstance, ConnectorAction } from '../model/types';

interface ActionExecutorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  instance: ConnectorInstance | null;
}

export function ActionExecutorDialog({
  open,
  onOpenChange,
  instance,
}: ActionExecutorDialogProps) {
  const [selectedAction, setSelectedAction] = useState<ConnectorAction | null>(null);
  const [parameters, setParameters] = useState<Record<string, any>>({});
  const [executionResult, setExecutionResult] = useState<any>(null);

  const executeMutation = useMutateExecuteAction();

  // Fetch available actions
  const { data: actions, isLoading: isLoadingActions } = useQuery({
    queryKey: ['connector-actions', instance?.id],
    queryFn: async () => {
      if (!instance) return [];
      const response = await apiClient.get<{ actions: ConnectorAction[] }>(
        `/connectors/instances/${instance.id}/actions`
      );
      return response.data.actions;
    },
    enabled: open && !!instance,
  });

  React.useEffect(() => {
    if (open) {
      setSelectedAction(null);
      setParameters({});
      setExecutionResult(null);
    }
  }, [open]);

  const handleParameterChange = (name: string, value: any) => {
    setParameters((prev) => ({ ...prev, [name]: value }));
  };

  const handleExecute = async () => {
    if (!instance || !selectedAction) return;

    try {
      const result = await executeMutation.mutateAsync({
        instanceId: instance.id,
        action_id: selectedAction.id,
        parameters,
      });

      setExecutionResult(result);
    } catch (error: any) {
      setExecutionResult({
        success: false,
        error: error.message || 'Failed to execute action',
      });
    }
  };

  if (!instance) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Execute Action</DialogTitle>
          <DialogDescription>
            Run actions on {instance.name}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Action Selection */}
          {!selectedAction ? (
            <div className="space-y-3">
              <Label>Select an action</Label>
              {isLoadingActions ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin" />
                </div>
              ) : actions && actions.length > 0 ? (
                <div className="space-y-2">
                  {actions.map((action) => (
                    <Card
                      key={action.id}
                      className="cursor-pointer hover:bg-accent transition-colors"
                      onClick={() => setSelectedAction(action)}
                    >
                      <CardHeader className="p-4">
                        <CardTitle className="text-base">{action.name}</CardTitle>
                        {action.description && (
                          <CardDescription className="text-sm">
                            {action.description}
                          </CardDescription>
                        )}
                      </CardHeader>
                    </Card>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-8">
                  No actions available for this connector
                </p>
              )}
            </div>
          ) : (
            <>
              {/* Selected Action */}
              <div className="flex items-center justify-between p-3 bg-accent rounded-lg">
                <div>
                  <p className="font-medium">{selectedAction.name}</p>
                  {selectedAction.description && (
                    <p className="text-sm text-muted-foreground">{selectedAction.description}</p>
                  )}
                </div>
                <Button variant="ghost" size="sm" onClick={() => setSelectedAction(null)}>
                  Change
                </Button>
              </div>

              {/* Parameters */}
              {selectedAction.parameters && selectedAction.parameters.length > 0 && (
                <div className="space-y-4">
                  <Label>Parameters</Label>
                  {selectedAction.parameters.map((param) => (
                    <div key={param.name} className="space-y-2">
                      <Label htmlFor={param.name}>
                        {param.name}
                        {param.required && <span className="text-destructive ml-1">*</span>}
                      </Label>
                      {param.description && (
                        <p className="text-sm text-muted-foreground">{param.description}</p>
                      )}
                      {param.type === 'string' && param.name.toLowerCase().includes('text') ? (
                        <Textarea
                          id={param.name}
                          placeholder={param.default || `Enter ${param.name}`}
                          value={parameters[param.name] || ''}
                          onChange={(e) => handleParameterChange(param.name, e.target.value)}
                          rows={3}
                        />
                      ) : (
                        <Input
                          id={param.name}
                          type={param.type === 'number' ? 'number' : 'text'}
                          placeholder={param.default || `Enter ${param.name}`}
                          value={parameters[param.name] || ''}
                          onChange={(e) =>
                            handleParameterChange(
                              param.name,
                              param.type === 'number' ? Number(e.target.value) : e.target.value
                            )
                          }
                        />
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Execution Result */}
              {executionResult && (
                <div
                  className={`p-4 rounded-lg border ${
                    executionResult.success
                      ? 'bg-green-50 border-green-200'
                      : 'bg-red-50 border-red-200'
                  }`}
                >
                  <div className="flex items-start gap-2">
                    {executionResult.success ? (
                      <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                    )}
                    <div className="flex-1">
                      <p className="font-medium">
                        {executionResult.success ? 'Success!' : 'Failed'}
                      </p>
                      {executionResult.message && (
                        <p className="text-sm mt-1">{executionResult.message}</p>
                      )}
                      {executionResult.error && (
                        <p className="text-sm mt-1 text-red-700">{executionResult.error}</p>
                      )}
                      {executionResult.data && (
                        <pre className="text-xs mt-2 p-2 bg-white/50 rounded overflow-x-auto">
                          {JSON.stringify(executionResult.data, null, 2)}
                        </pre>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Execute Button */}
              <div className="flex gap-2 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setSelectedAction(null)}
                  disabled={executeMutation.isPending}
                  className="flex-1"
                >
                  Back
                </Button>
                <Button
                  onClick={handleExecute}
                  disabled={executeMutation.isPending}
                  className="flex-1"
                >
                  {executeMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Executing...
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 mr-2" />
                      Execute
                    </>
                  )}
                </Button>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

