/**
 * EditApprovalMatrixDialog Component
 * 
 * Simple edit dialog for approval matrix (metadata only, not conditions/chain)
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
} from '@synteraiq/design-system';
import { useUpdateApprovalMatrix } from '../../api/useUpdateApprovalMatrix';
import type { ApprovalMatrix } from '../../model/types';

interface EditApprovalMatrixDialogProps {
  matrix: ApprovalMatrix | null;
  isOpen: boolean;
  onClose: () => void;
}

export const EditApprovalMatrixDialog = ({
  matrix,
  isOpen,
  onClose,
}: EditApprovalMatrixDialogProps) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('50');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const updateMutation = useUpdateApprovalMatrix();

  // Initialize form when matrix changes
  useEffect(() => {
    if (matrix) {
      setName(matrix.name);
      setDescription(matrix.description || '');
      setPriority(matrix.priority.toString());
    }
  }, [matrix]);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!name.trim()) {
      newErrors.name = 'Name is required';
    }

    const priorityNum = parseInt(priority);
    if (isNaN(priorityNum) || priorityNum < 1 || priorityNum > 100) {
      newErrors.priority = 'Priority must be between 1 and 100';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!matrix || !validate()) return;

    try {
      await updateMutation.mutateAsync({
        id: matrix.id,
        data: {
          name,
          description: description || undefined,
          priority: parseInt(priority),
        },
      });
      handleClose();
    } catch (error) {
      // Error handled by mutation
    }
  };

  const handleClose = () => {
    setErrors({});
    onClose();
  };

  if (!matrix) return null;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader className="pb-4 border-b">
          <DialogTitle className="text-base font-semibold">Edit Approval Matrix</DialogTitle>
          <p className="text-xs text-muted-foreground mt-1.5">
            Update matrix metadata (conditions and chain cannot be changed)
          </p>
        </DialogHeader>

        <div className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label>Matrix Name *</Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-9 text-sm"
            />
            {errors.name && (
              <p className="text-xs text-destructive">{errors.name}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Description</Label>
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional description"
              className="h-9 text-sm"
            />
          </div>

          <div className="space-y-2">
            <Label>Priority (1-100)</Label>
            <Input
              type="number"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="h-9 text-sm"
              min="1"
              max="100"
            />
            {errors.priority && (
              <p className="text-xs text-destructive">{errors.priority}</p>
            )}
            <p className="text-xs text-muted-foreground">Higher priority = checked first</p>
          </div>
        </div>

        <DialogFooter className="pt-4 border-t">
          <Button
            variant="outline"
            onClick={handleClose}
            className="h-9 text-sm"
            disabled={updateMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={updateMutation.isPending}
            className="h-9 text-sm"
          >
            {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

