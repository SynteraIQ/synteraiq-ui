/**
 * Feature Flag Card Component
 * 
 * Displays individual feature flag with toggle and metadata
 */

'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { 
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Label,
  Textarea,
  Switch,
} from '@synteraiq/design-system';
import type { FeatureFlagWithMeta } from '../model/feature-flags-types';

interface FeatureFlagCardProps {
  flag: FeatureFlagWithMeta;
  onToggle: (flagName: string, enabled: boolean, reason?: string) => Promise<void>;
  isUpdating: boolean;
}

export function FeatureFlagCard({ flag, onToggle, isUpdating }: FeatureFlagCardProps) {
  const [showDialog, setShowDialog] = useState(false);
  const [pendingState, setPendingState] = useState<boolean | null>(null);
  const [reason, setReason] = useState('');

  const handleSwitchChange = (checked: boolean) => {
    setPendingState(checked);
    setShowDialog(true);
  };

  const handleConfirm = async () => {
    if (pendingState === null) return;

    try {
      await onToggle(flag.name, pendingState, reason || undefined);
      toast.success(`Feature flag ${pendingState ? 'enabled' : 'disabled'}`);
      setShowDialog(false);
      setReason('');
      setPendingState(null);
    } catch (error) {
      toast.error('Failed to update feature flag');
    }
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      notifications: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
      ai_features: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
      iq_modules: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
      workflows: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
      security: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
      advanced: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200',
    };
    return colors[category] || colors.advanced;
  };

  return (
    <>
      <Card className="hover:shadow-md transition-shadow">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <CardTitle className="text-base font-medium">
                  {flag.name.replace(/_/g, ' ').replace(/^enable /, '')}
                </CardTitle>
                {flag.hasOverride && (
                  <Badge variant="outline" className="text-xs">
                    {flag.overrideLevel} override
                  </Badge>
                )}
              </div>
              <CardDescription className="text-sm">
                {flag.description}
              </CardDescription>
            </div>
            <Switch
              checked={flag.enabled}
              onCheckedChange={handleSwitchChange}
              disabled={isUpdating}
              className="ml-4"
            />
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="flex items-center gap-2">
            <Badge className={getCategoryColor(flag.category)} variant="secondary">
              {flag.category.replace(/_/g, ' ')}
            </Badge>
            <span className={`text-xs font-medium ${flag.enabled ? 'text-green-600' : 'text-gray-400'}`}>
              {flag.enabled ? '● Enabled' : '○ Disabled'}
            </span>
          </div>
        </CardContent>
      </Card>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {pendingState ? 'Enable' : 'Disable'} Feature Flag?
            </DialogTitle>
            <DialogDescription>
              You are about to {pendingState ? 'enable' : 'disable'} <strong>{flag.name}</strong>.
              This change will take effect immediately (within 5 minutes due to caching).
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-2">
            <Label htmlFor="reason">Reason (optional)</Label>
            <Textarea
              id="reason"
              placeholder="Why are you making this change?"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
            />
          </div>

          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => {
                setReason('');
                setPendingState(null);
                setShowDialog(false);
              }}
            >
              Cancel
            </Button>
            <Button onClick={handleConfirm}>
              Confirm {pendingState ? 'Enable' : 'Disable'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

