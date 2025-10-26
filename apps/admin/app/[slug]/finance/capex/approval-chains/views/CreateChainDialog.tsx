/**
 * CreateChainDialog Component
 * 
 * Dialog for creating a new approval chain with levels
 */

'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  Button,
  Input,
  Label,
  Badge
} from '@synteraiq/design-system';
import { Plus, X } from 'lucide-react';
import { useCreateApprovalChain } from '@/src/features/approval-matrix/api/useCreateApprovalChain';
import type { ApprovalLevelRequest } from '@/src/features/approval-matrix/model/types';

interface CreateChainDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CreateChainDialog = ({ isOpen, onClose }: CreateChainDialogProps) => {
  const [chainName, setChainName] = useState('');
  const [chainDescription, setChainDescription] = useState('');
  const [levels, setLevels] = useState<ApprovalLevelRequest[]>([
    { level_order: 1, role_code: 'GM', role_title: 'General Manager', can_delegate: false },
  ]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const createMutation = useCreateApprovalChain();

  // Add level
  const handleAddLevel = () => {
    const nextOrder = levels.length + 1;
    setLevels([...levels, {
      level_order: nextOrder,
      role_code: '',
      role_title: '',
      can_delegate: false,
    }]);
  };

  // Remove level
  const handleRemoveLevel = (index: number) => {
    if (levels.length > 1) {
      setLevels(levels.filter((_, i) => i !== index));
    }
  };

  // Update level
  const handleUpdateLevel = (index: number, field: string, value: any) => {
    const updated = [...levels];
    updated[index] = { ...updated[index], [field]: value };
    setLevels(updated);
  };

  // Validate
  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!chainName.trim()) {
      newErrors.chainName = 'Chain name is required';
    }
    
    const invalidLevels = levels.filter(l => !l.role_code || !l.role_title);
    if (invalidLevels.length > 0) {
      newErrors.levels = 'All levels must have role code and title';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle submit
  const handleSubmit = async () => {
    if (!validate()) return;

    try {
      await createMutation.mutateAsync({
        name: chainName,
        description: chainDescription || undefined,
        levels: levels.map((l, idx) => ({
          ...l,
          level_order: idx + 1,  // Ensure sequential
        })),
      });

      // Reset and close
      handleClose();
    } catch (error) {
      // Error handled by mutation
    }
  };

  const handleClose = () => {
    setChainName('');
    setChainDescription('');
    setLevels([{ level_order: 1, role_code: 'GM', role_title: 'General Manager', can_delegate: false }]);
    setErrors({});
    onClose();
  };

  const isPending = createMutation.isPending;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader className="pb-4 border-b">
          <DialogTitle className="text-base font-semibold">Create Approval Chain</DialogTitle>
          <p className="text-xs text-muted-foreground mt-1.5">
            Define a reusable approval sequence that can be applied to matrices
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

          {/* Approval Levels */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Approval Levels *</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddLevel}
                className="h-7 text-xs gap-1"
              >
                <Plus className="h-3 w-3" />
                Add Level
              </Button>
            </div>
            
            <div className="space-y-2">
              {levels.map((level, index) => (
                <div key={index} className="flex items-start gap-2 p-3 bg-muted/30 rounded-md">
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="text-xs font-mono">
                        L{index + 1}
                      </Badge>
                      {levels.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveLevel(index)}
                          className="h-6 w-6 p-0 ml-auto"
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <Input
                        value={level.role_code}
                        onChange={(e) => handleUpdateLevel(index, 'role_code', e.target.value.toUpperCase())}
                        placeholder="Code (e.g., GM)"
                        className="h-8 text-xs"
                      />
                      <Input
                        value={level.role_title}
                        onChange={(e) => handleUpdateLevel(index, 'role_title', e.target.value)}
                        placeholder="Title (e.g., General Manager)"
                        className="h-8 text-xs"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {errors.levels && (
              <p className="text-xs text-destructive">{errors.levels}</p>
            )}
          </div>
        </div>

        <DialogFooter className="pt-4 border-t">
          <Button
            variant="outline"
            onClick={handleClose}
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
            {isPending ? 'Creating...' : 'Create Chain'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

