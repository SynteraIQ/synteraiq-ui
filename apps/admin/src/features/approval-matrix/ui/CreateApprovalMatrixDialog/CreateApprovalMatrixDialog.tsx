/**
 * CreateApprovalMatrixDialog Component (Simplified)
 * 
 * Create approval matrix with inline JSON levels - no separate chains!
 */

'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@synteraiq/design-system';
import { Plus, Trash2, MoveUp, MoveDown } from 'lucide-react';
import { useCreateApprovalMatrix } from '../../api/useCreateApprovalMatrix';
import { useFetchBusinessRoles } from '@/src/features/business-roles/api/useFetchBusinessRoles';
import type { ApprovalLevelData } from '../../model/types';

interface CreateApprovalMatrixDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CreateApprovalMatrixDialog = ({
  isOpen,
  onClose,
}: CreateApprovalMatrixDialogProps) => {
  const searchParams = useSearchParams();
  const playbookId = searchParams?.get('playbook_id');
  
  // Fetch business roles
  const { data: businessRoles } = useFetchBusinessRoles();
  
  // Form state
  const [matrixName, setMatrixName] = useState('');
  const [matrixDescription, setMatrixDescription] = useState('');
  const [amountMin, setAmountMin] = useState('');
  const [amountMax, setAmountMax] = useState('');
  const [category, setCategory] = useState<'budgeted' | 'unbudgeted'>('budgeted');
  const [priority, setPriority] = useState('50');
  const [approvalLevels, setApprovalLevels] = useState<ApprovalLevelData[]>([
    { level: 1, business_role_code: '', sla_hours: 24, can_delegate: false }
  ]);
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  const createMatrixMutation = useCreateApprovalMatrix();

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
    if (approvalLevels.length === 1) return; // At least one level required
    const newLevels = approvalLevels.filter((_, i) => i !== index);
    // Renumber levels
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
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === approvalLevels.length - 1) return;
    
    const newLevels = [...approvalLevels];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    [newLevels[index], newLevels[targetIndex]] = [newLevels[targetIndex], newLevels[index]];
    
    // Renumber
    newLevels.forEach((level, i) => {
      level.level = i + 1;
    });
    setApprovalLevels(newLevels);
  };

  // Validate
  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!matrixName.trim()) newErrors.matrixName = 'Matrix name is required';
    if (!amountMin || parseFloat(amountMin) < 0) newErrors.amountMin = 'Valid minimum amount required';
    if (amountMax && parseFloat(amountMax) < parseFloat(amountMin)) {
      newErrors.amountMax = 'Maximum must be greater than minimum';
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

  // Handle submit
  const handleSubmit = async () => {
    if (!validate()) return;

    try {
      const conditions: Record<string, any> = {
        amount_min: parseFloat(amountMin),
        is_budgeted: category === 'budgeted',  // Add category condition
      };
      
      if (amountMax) {
        conditions.amount_max = parseFloat(amountMax);
      }

      await createMatrixMutation.mutateAsync({
        name: matrixName,
        description: matrixDescription || undefined,
        playbook_id: playbookId || undefined,
        conditions,
        approval_levels: approvalLevels,
        priority: parseInt(priority),
        is_active: true,
      });

      handleClose();
    } catch (error) {
      console.error('Failed to create matrix:', error);
    }
  };

  // Handle close
  const handleClose = () => {
    setMatrixName('');
    setMatrixDescription('');
    setAmountMin('');
    setAmountMax('');
    setCategory('budgeted');
    setPriority('50');
    setApprovalLevels([
      { level: 1, business_role_code: '', sla_hours: 24, can_delegate: false }
    ]);
    setErrors({});
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create Approval Matrix</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Basic Info */}
          <div className="space-y-4">
            <div>
              <Label htmlFor="matrixName">Matrix Name *</Label>
              <Input
                id="matrixName"
                value={matrixName}
                onChange={(e) => setMatrixName(e.target.value)}
                placeholder="e.g., 5-10L Budgeted"
                className={errors.matrixName ? 'border-red-500' : ''}
              />
              {errors.matrixName && (
                <p className="text-xs text-red-500 mt-1">{errors.matrixName}</p>
              )}
            </div>

            <div>
              <Label htmlFor="matrixDescription">Description</Label>
              <Input
                id="matrixDescription"
                value={matrixDescription}
                onChange={(e) => setMatrixDescription(e.target.value)}
                placeholder="Optional description"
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
                <SelectTrigger id="category">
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

            <div>
              <Label htmlFor="priority">Priority</Label>
              <Input
                id="priority"
                type="number"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                placeholder="50"
                min="1"
                max="100"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Higher priority matrices are checked first (1-100)
              </p>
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

        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={createMatrixMutation.isPending}>
            {createMatrixMutation.isPending ? 'Creating...' : 'Create Matrix'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
