/**
 * EditChainDialog Component
 * 
 * Dialog for editing an existing approval chain
 * Note: Levels are read-only (create new chain to change levels)
 */

'use client';

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  Button,
  Input,
  Label,
  Badge,
  Checkbox
} from '@synteraiq/design-system';
import { GitBranch } from 'lucide-react';
import { useUpdateApprovalChain } from '@/src/features/approval-matrix/api/useUpdateApprovalChain';
import type { ApprovalChain } from '@/src/features/approval-matrix/model/types';

interface EditChainDialogProps {
  chain: ApprovalChain | null;
  isOpen: boolean;
  onClose: () => void;
}

export const EditChainDialog = ({ chain, isOpen, onClose }: EditChainDialogProps) => {
  const [chainName, setChainName] = useState('');
  const [chainDescription, setChainDescription] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const updateMutation = useUpdateApprovalChain();

  // Populate form when chain changes
  useEffect(() => {
    if (chain) {
      setChainName(chain.name);
      setChainDescription(chain.description || '');
      setIsActive(chain.is_active);
    }
  }, [chain]);

  // Validate
  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!chainName.trim()) {
      newErrors.chainName = 'Chain name is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle submit
  const handleSubmit = async () => {
    if (!chain || !validate()) return;

    try {
      await updateMutation.mutateAsync({
        id: chain.id,
        data: {
          name: chainName,
          description: chainDescription || undefined,
          is_active: isActive,
        },
      });

      onClose();
    } catch (error) {
      // Error handled by mutation
    }
  };

  if (!chain) return null;

  const isPending = updateMutation.isPending;

  const levelFlow = chain.levels
    ? chain.levels
        .sort((a, b) => a.level_order - b.level_order)
        .map(l => l.business_role?.code || 'Unknown')
        .join(' → ')
    : 'No levels';

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader className="pb-4 border-b">
          <DialogTitle className="text-base font-semibold">Edit Approval Chain</DialogTitle>
          <p className="text-xs text-muted-foreground mt-1.5">
            Update chain metadata (levels cannot be edited)
          </p>
        </DialogHeader>

        <div className="space-y-4 pt-4">
          {/* Chain Name */}
          <div className="space-y-2">
            <Label>Chain Name *</Label>
            <Input
              value={chainName}
              onChange={(e) => setChainName(e.target.value)}
              placeholder="e.g., Standard Executive Approval"
              className="h-9 text-sm"
            />
            {errors.chainName && (
              <p className="text-xs text-destructive">{errors.chainName}</p>
            )}
          </div>

          {/* Chain Description */}
          <div className="space-y-2">
            <Label>Description</Label>
            <Input
              value={chainDescription}
              onChange={(e) => setChainDescription(e.target.value)}
              placeholder="Optional description"
              className="h-9 text-sm"
            />
          </div>

          {/* Approval Levels (Read-only) */}
          <div className="space-y-2">
            <Label>Approval Levels (Read-only)</Label>
            <div className="p-3 bg-muted/30 rounded-md">
              <div className="flex items-center gap-2">
                <GitBranch className="h-3 w-3 text-blue-600" />
                <span className="font-mono text-xs">{levelFlow}</span>
                <Badge variant="outline" className="text-xs ml-auto">
                  {chain.levels?.length || 0} {chain.levels?.length === 1 ? 'level' : 'levels'}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                To change levels, create a new chain
              </p>
            </div>
          </div>

          {/* Active Status */}
          <div className="flex items-center space-x-2">
            <Checkbox
              id="is-active"
              checked={isActive}
              onCheckedChange={(checked) => setIsActive(checked === true)}
            />
            <Label
              htmlFor="is-active"
              className="text-sm font-normal cursor-pointer"
            >
              Active (can be used in new matrices)
            </Label>
          </div>
        </div>

        <DialogFooter className="pt-4 border-t">
          <Button
            variant="outline"
            onClick={onClose}
            className="h-9 text-sm"
            disabled={isPending}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isPending}
            className="h-9 text-sm"
          >
            {isPending ? 'Saving...' : 'Save Changes'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

