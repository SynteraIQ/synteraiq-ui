/**
 * EditBusinessRoleDialog Component
 * 
 * Dialog for editing existing business roles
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
  Textarea,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@synteraiq/design-system';
import { useUpdateBusinessRole } from '../../api/useUpdateBusinessRole';
import type { BusinessRole, BusinessRoleCategory } from '../../model/types';

interface EditBusinessRoleDialogProps {
  isOpen: boolean;
  onClose: () => void;
  role: BusinessRole;
}

export const EditBusinessRoleDialog = ({
  isOpen,
  onClose,
  role,
}: EditBusinessRoleDialogProps) => {
  const updateMutation = useUpdateBusinessRole(role.id);

  const [name, setName] = useState(role.name);
  const [category, setCategory] = useState<BusinessRoleCategory | undefined>(role.category);
  const [description, setDescription] = useState(role.description || '');
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Reset form when role changes
  useEffect(() => {
    setName(role.name);
    setCategory(role.category);
    setDescription(role.description || '');
    setErrors({});
  }, [role]);

  // Validation
  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!name.trim()) {
      newErrors.name = 'Name is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle submit
  const handleSubmit = async () => {
    if (!validate()) return;

    try {
      await updateMutation.mutateAsync({
        name: name.trim(),
        category,
        description: description.trim() || undefined,
      });

      onClose();
    } catch (error: any) {
      console.error('Failed to update business role:', error);
      
      // Extract error message from response
      let errorMessage = 'Failed to update business role. Please try again.';
      
      if (error?.message?.includes('409') || error?.status === 409) {
        errorMessage = 'A conflict occurred. This may be due to concurrent updates or validation errors.';
      } else if (error?.message?.includes('404') || error?.status === 404) {
        errorMessage = 'This business role no longer exists. It may have been deleted.';
      } else if (error?.message) {
        errorMessage = error.message;
      }
      
      setErrors({ submit: errorMessage });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader className="pb-4 border-b">
          <DialogTitle className="text-base font-semibold">
            Edit Business Role
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 pt-4">
          {/* Code (Read-only) */}
          <div className="space-y-2">
            <Label htmlFor="code">Code</Label>
            <Input
              id="code"
              className="h-9 font-mono bg-muted"
              value={role.code}
              disabled
            />
            <p className="text-xs text-muted-foreground">
              Code cannot be changed after creation
            </p>
          </div>

          {/* Scope (Read-only) */}
          <div className="space-y-2">
            <Label htmlFor="scope">Scope</Label>
            <Input
              id="scope"
              className="h-9 bg-muted capitalize"
              value={role.scope}
              disabled
            />
            <p className="text-xs text-muted-foreground">
              Scope cannot be changed after creation
            </p>
          </div>

          {/* Name */}
          <div className="space-y-2">
            <Label htmlFor="name">
              Role Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="name"
              className="h-9"
              placeholder="Head of Department"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            {errors.name && (
              <p className="text-xs text-destructive">{errors.name}</p>
            )}
          </div>

          {/* Category */}
          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <Select 
              value={category || 'approval'} 
              onValueChange={(value) => setCategory(value as BusinessRoleCategory)}
            >
              <SelectTrigger className="h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="approval">Approval</SelectItem>
                <SelectItem value="finance">Finance</SelectItem>
                <SelectItem value="operations">Operations</SelectItem>
                <SelectItem value="technical">Technical</SelectItem>
                <SelectItem value="executive">Executive</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              className="min-h-[80px] text-sm"
              placeholder="Describe the role's responsibilities..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {/* Submit Error */}
          {errors.submit && (
            <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-md">
              {errors.submit}
            </div>
          )}
        </div>

        <DialogFooter className="pt-4 border-t">
          <Button
            variant="outline"
            className="h-9 text-sm"
            onClick={onClose}
            disabled={updateMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            className="h-9 text-sm"
            onClick={handleSubmit}
            disabled={updateMutation.isPending}
          >
            {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

