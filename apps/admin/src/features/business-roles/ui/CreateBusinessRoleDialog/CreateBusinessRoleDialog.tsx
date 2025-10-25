/**
 * CreateBusinessRoleDialog Component
 * 
 * Dialog for creating new business roles (HOD, CFO, SPG, etc.)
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
  Textarea,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@synteraiq/design-system';
import { useCreateBusinessRole } from '../../api/useCreateBusinessRole';
import type { BusinessRoleScope, BusinessRoleCategory } from '../../model/types';

interface CreateBusinessRoleDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CreateBusinessRoleDialog = ({
  isOpen,
  onClose,
}: CreateBusinessRoleDialogProps) => {
  const createMutation = useCreateBusinessRole();

  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [scope, setScope] = useState<BusinessRoleScope>('department');
  const [category, setCategory] = useState<BusinessRoleCategory>('approval');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Validation
  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!code.trim()) {
      newErrors.code = 'Code is required';
    } else if (!/^[A-Z0-9_]+$/.test(code)) {
      newErrors.code = 'Code must be uppercase letters, numbers, or underscores only';
    }

    if (!name.trim()) {
      newErrors.name = 'Name is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Auto-generate code from name
  const handleNameChange = (value: string) => {
    setName(value);
    if (!code) {
      // Auto-generate code: "Head of Department" → "HOD"
      const autoCode = value
        .split(' ')
        .map((word) => word.charAt(0))
        .join('')
        .toUpperCase();
      setCode(autoCode);
    }
  };

  // Handle submit
  const handleSubmit = async () => {
    if (!validate()) return;

    try {
      await createMutation.mutateAsync({
        code: code.trim().toUpperCase(),
        name: name.trim(),
        scope,
        category,
        description: description.trim() || undefined,
      });

      // Reset and close
      setCode('');
      setName('');
      setScope('department');
      setCategory('approval');
      setDescription('');
      setErrors({});
      onClose();
    } catch (error: any) {
      console.error('Failed to create business role:', error);
      
      // Extract error message from response
      let errorMessage = 'Failed to create business role. Please try again.';
      
      if (error?.message?.includes('409') || error?.status === 409) {
        errorMessage = `A role with code "${code}" already exists. Please use a different code.`;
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
            Create Business Role
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 pt-4">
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
              onChange={(e) => handleNameChange(e.target.value)}
            />
            {errors.name && (
              <p className="text-xs text-destructive">{errors.name}</p>
            )}
          </div>

          {/* Code */}
          <div className="space-y-2">
            <Label htmlFor="code">
              Code <span className="text-destructive">*</span>
            </Label>
            <Input
              id="code"
              className="h-9 font-mono"
              placeholder="HOD"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
            />
            {errors.code && (
              <p className="text-xs text-destructive">{errors.code}</p>
            )}
            <p className="text-xs text-muted-foreground">
              Uppercase letters, numbers, and underscores only. Must be unique. (e.g., HOD, CFO, SPG)
            </p>
          </div>

          {/* Scope */}
          <div className="space-y-2">
            <Label htmlFor="scope">Scope</Label>
            <Select value={scope} onValueChange={(value) => setScope(value as BusinessRoleScope)}>
              <SelectTrigger className="h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="account">Account</SelectItem>
                <SelectItem value="workspace">Workspace</SelectItem>
                <SelectItem value="department">Department</SelectItem>
                <SelectItem value="project">Project</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              Where this role operates (most roles are Department-level)
            </p>
          </div>

          {/* Category */}
          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <Select value={category} onValueChange={(value) => setCategory(value as BusinessRoleCategory)}>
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
            disabled={createMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            className="h-9 text-sm"
            onClick={handleSubmit}
            disabled={createMutation.isPending}
          >
            {createMutation.isPending ? 'Creating...' : 'Create Role'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

