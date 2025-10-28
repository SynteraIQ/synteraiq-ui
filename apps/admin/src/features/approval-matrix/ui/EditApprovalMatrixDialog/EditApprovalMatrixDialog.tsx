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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Badge,
} from '@synteraiq/design-system';
import { Plus, Trash2, MoveUp, MoveDown } from 'lucide-react';
import { useUpdateApprovalMatrix } from '../../api/useUpdateApprovalMatrix';
import { useFetchBusinessRoles } from '@/src/features/business-roles/api/useFetchBusinessRoles';
import type { ApprovalMatrix, ApprovalLevelData } from '../../model/types';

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
  const { data: businessRoles } = useFetchBusinessRoles();
  
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [amountMin, setAmountMin] = useState('');
  const [amountMax, setAmountMax] = useState('');
  const [category, setCategory] = useState<'budgeted' | 'unbudgeted'>('budgeted');
  const [priority, setPriority] = useState('50');
  const [approvalLevels, setApprovalLevels] = useState<ApprovalLevelData[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const updateMutation = useUpdateApprovalMatrix();

  // Initialize form when matrix changes
  useEffect(() => {
    if (matrix) {
      setName(matrix.name);
      setDescription(matrix.description || '');
      setPriority(matrix.priority.toString());
      
      // Extract conditions
      const conditions = matrix.conditions || {};
      setAmountMin(conditions.amount_min?.toString() || '0');
      setAmountMax(conditions.amount_max?.toString() || '');
      setCategory(conditions.is_budgeted ? 'budgeted' : 'unbudgeted');
      
      // Extract approval levels
      setApprovalLevels(matrix.approval_levels || []);
    }
  }, [matrix]);

  // Add level
  const addLevel = () => {
    const nextLevel = approvalLevels.length + 1;
    setApprovalLevels([
      ...approvalLevels,
      { level: nextLevel, business_role_code: '', sla_hours: 24, can_delegate: false }
    ]);
  };

  // Remove level
  const removeLevel = (index: number) => {
    if (approvalLevels.length === 1) return;
    const newLevels = approvalLevels.filter((_, i) => i !== index);
    newLevels.forEach((level, i) => {
      level.level = i + 1;
    });
    setApprovalLevels(newLevels);
  };

  // Update level
  const updateLevel = (index: number, field: keyof ApprovalLevelData, value: any) => {
    const newLevels = [...approvalLevels];
    newLevels[index] = { ...newLevels[index], [field]: value };
    setApprovalLevels(newLevels);
  };

  // Move level
  const moveLevel = (index: number, direction: 'up' | 'down') => {
    const newLevels = [...approvalLevels];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    [newLevels[index], newLevels[targetIndex]] = [newLevels[targetIndex], newLevels[index]];
    newLevels.forEach((level, i) => {
      level.level = i + 1;
    });
    setApprovalLevels(newLevels);
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!name.trim()) newErrors.name = 'Name is required';
    if (!amountMin || parseFloat(amountMin) < 0) newErrors.amountMin = 'Valid minimum amount required';
    if (amountMax && parseFloat(amountMax) < parseFloat(amountMin)) {
      newErrors.amountMax = 'Maximum must be greater than minimum';
    }

    const priorityNum = parseInt(priority);
    if (isNaN(priorityNum) || priorityNum < 1 || priorityNum > 100) {
      newErrors.priority = 'Priority must be between 1 and 100';
    }

    // Validate levels
    approvalLevels.forEach((level, index) => {
      if (!level.business_role_code) {
        newErrors[`level_${index}`] = 'Business role is required';
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!matrix || !validate()) return;

    try {
      const conditions: Record<string, any> = {
        amount_min: parseFloat(amountMin),
        is_budgeted: category === 'budgeted',
      };
      
      if (amountMax) {
        conditions.amount_max = parseFloat(amountMax);
      }

      await updateMutation.mutateAsync({
        id: matrix.id,
        data: {
          name,
          description: description || undefined,
          priority: parseInt(priority),
          conditions,
          approval_levels: approvalLevels,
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
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="pb-4 border-b">
          <DialogTitle className="text-base font-semibold">Edit Approval Matrix</DialogTitle>
          <p className="text-xs text-muted-foreground mt-1.5">
            Update matrix configuration including conditions and approval levels
          </p>
        </DialogHeader>

        <div className="space-y-6 pt-4">
          {/* Basic Info */}
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Matrix Name *</Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-9 text-sm"
                placeholder="e.g., 5-10L Budgeted"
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
          </div>

          {/* Conditions */}
          <div className="space-y-4 border-t pt-4">
            <h3 className="text-sm font-semibold">Conditions (When to Apply)</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="amountMin">Min Amount (₹) *</Label>
                <Input
                  id="amountMin"
                  type="number"
                  value={amountMin}
                  onChange={(e) => setAmountMin(e.target.value)}
                  placeholder="0"
                  className={errors.amountMin ? 'border-red-500' : ''}
                />
                {errors.amountMin && (
                  <p className="text-xs text-red-500 mt-1">{errors.amountMin}</p>
                )}
              </div>

              <div>
                <Label htmlFor="amountMax">Max Amount (₹)</Label>
                <Input
                  id="amountMax"
                  type="number"
                  value={amountMax}
                  onChange={(e) => setAmountMax(e.target.value)}
                  placeholder="Unlimited"
                  className={errors.amountMax ? 'border-red-500' : ''}
                />
                {errors.amountMax && (
                  <p className="text-xs text-red-500 mt-1">{errors.amountMax}</p>
                )}
              </div>
            </div>

            <div>
              <Label htmlFor="category">Category *</Label>
              <Select value={category} onValueChange={(value) => setCategory(value as 'budgeted' | 'unbudgeted')}>
                <SelectTrigger id="category" className="h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="budgeted">Budgeted</SelectItem>
                  <SelectItem value="unbudgeted">Unbudgeted</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground mt-1">
                Apply this matrix to budgeted or unbudgeted proposals
              </p>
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

          {/* Approval Levels */}
          <div className="space-y-4 border-t pt-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Approval Sequence (Who Approves)</h3>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addLevel}
              >
                <Plus className="h-3.5 w-3.5 mr-1" />
                Add Level
              </Button>
            </div>

            <div className="space-y-3">
              {approvalLevels.map((level, index) => (
                <div key={index} className="flex items-start gap-2 p-3 border rounded-lg bg-muted/30">
                  <div className="flex-1 space-y-3">
                    <div className="flex items-center justify-between">
                      <Badge variant="outline" className="text-xs">
                        Level {level.level}
                      </Badge>
                      <div className="flex items-center gap-1">
                        {index > 0 && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0"
                            onClick={() => moveLevel(index, 'up')}
                          >
                            <MoveUp className="h-3 w-3" />
                          </Button>
                        )}
                        {index < approvalLevels.length - 1 && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0"
                            onClick={() => moveLevel(index, 'down')}
                          >
                            <MoveDown className="h-3 w-3" />
                          </Button>
                        )}
                        {approvalLevels.length > 1 && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0 text-destructive hover:text-destructive"
                            onClick={() => removeLevel(index)}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label className="text-xs">Business Role *</Label>
                        <Select
                          value={level.business_role_code}
                          onValueChange={(value) => updateLevel(index, 'business_role_code', value)}
                        >
                          <SelectTrigger className={errors[`level_${index}`] ? 'border-red-500' : ''}>
                            <SelectValue placeholder="Select role" />
                          </SelectTrigger>
                          <SelectContent>
                            {businessRoles?.map((role) => (
                              <SelectItem key={role.code} value={role.code}>
                                {role.code} - {role.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {errors[`level_${index}`] && (
                          <p className="text-xs text-red-500 mt-1">{errors[`level_${index}`]}</p>
                        )}
                      </div>

                      <div>
                        <Label className="text-xs">SLA (hours)</Label>
                        <Input
                          type="number"
                          value={level.sla_hours || 24}
                          onChange={(e) => updateLevel(index, 'sla_hours', parseInt(e.target.value))}
                          placeholder="24"
                          min="1"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <p className="text-xs text-muted-foreground">
              Add approval levels in sequential order. Each level must be approved before the next.
            </p>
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

