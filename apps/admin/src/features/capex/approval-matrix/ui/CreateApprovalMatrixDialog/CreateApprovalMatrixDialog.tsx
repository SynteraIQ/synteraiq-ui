/**
 * CreateApprovalMatrixDialog Component
 *
 * Linear-style minimal dialog for creating approval matrices
 */

'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  Button,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  FormField,
  FormSection
} from '@synteraiq/design-system';
import { Plus, X } from 'lucide-react';
import { useCreateApprovalMatrix } from '../../api/useCreateApprovalMatrix';
import { useFetchBusinessRoles } from '@/src/features/shared/business-roles/api/useFetchBusinessRoles';
import { usePlaybookFromRoute } from '@/src/shared/hooks/usePlaybookFromRoute';
import type { ApprovalLevelData } from '../../model/types';
import { STEP_TYPES, RESOLVERS, WHEN_CONDITIONS } from '../../model/constants';

interface CreateApprovalMatrixDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CreateApprovalMatrixDialog = ({
  isOpen,
  onClose,
}: CreateApprovalMatrixDialogProps) => {
  const params = useParams();
  const playbookSlug = (params?.playbookSlug as string) || 'capex';
  const workspaceSlug = (params as any)?.workspaceSlug as string | undefined;

  const { playbook } = usePlaybookFromRoute();
  const { data: businessRoles } = useFetchBusinessRoles();

  // Form state
  const [matrixName, setMatrixName] = useState('');
  const [matrixDescription, setMatrixDescription] = useState('');
  const [amountMin, setAmountMin] = useState('');
  const [amountMax, setAmountMax] = useState('');
  const [category, setCategory] = useState<'budgeted' | 'unbudgeted' | 'cross_util'>('budgeted');
  const [priority, setPriority] = useState('50');
  const [approvalLevels, setApprovalLevels] = useState<ApprovalLevelData[]>([
    { level: 1, business_role_code: '', sla_hours: 24, can_delegate: false }
  ]);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const createMatrixMutation = useCreateApprovalMatrix();

  const addLevel = () => {
    const nextLevel = approvalLevels.length + 1;
    setApprovalLevels([
      ...approvalLevels,
      { level: nextLevel, business_role_code: '', sla_hours: 24, can_delegate: false }
    ]);
  };

  const removeLevel = (index: number) => {
    if (approvalLevels.length === 1) return;
    const newLevels = approvalLevels.filter((_, i) => i !== index);
    newLevels.forEach((level, i) => {
      level.level = i + 1;
    });
    setApprovalLevels(newLevels);
  };

  const updateLevel = (index: number, field: keyof ApprovalLevelData, value: any) => {
    const newLevels = [...approvalLevels];
    newLevels[index] = { ...newLevels[index], [field]: value };
    setApprovalLevels(newLevels);
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!matrixName.trim()) newErrors.matrixName = 'Required';
    if (!amountMin || parseFloat(amountMin) < 0) newErrors.amountMin = 'Required';
    if (amountMax && parseFloat(amountMax) < parseFloat(amountMin)) {
      newErrors.amountMax = 'Must be > min';
    }

    approvalLevels.forEach((level, index) => {
      if (!level.business_role_code) {
        newErrors[`level_${index}`] = 'Required';
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    try {
      const conditions: Record<string, any> = {
        amount_min: parseFloat(amountMin),
      };

      // Set category-specific conditions
      if (category === 'cross_util') {
        conditions.workflow_type = 'cross_utilization';
      } else {
        conditions.is_budgeted = category === 'budgeted';
      }

      if (amountMax) {
        conditions.amount_max = parseFloat(amountMax);
      }

      await createMatrixMutation.mutateAsync({
        playbookSlug,
        workspaceSlug,
        data: {
          name: matrixName,
          description: matrixDescription || undefined,
          playbook_id: playbook?.id || undefined,
          conditions,
          approval_levels: approvalLevels,
          priority: parseInt(priority),
          is_active: true,
        }
      });

      handleClose();
    } catch (error) {
      console.error('Failed to create matrix:', error);
    }
  };

  const handleClose = () => {
    // Prevent closing while mutation is in progress
    if (createMatrixMutation.isPending) return;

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
      <DialogContent className="max-w-2xl p-0 gap-0 border-border/50">
        {/* Header */}
        <DialogHeader className="px-6 py-4 border-b border-border/50">
          <DialogTitle className="text-sm font-medium">New Approval Chain</DialogTitle>
        </DialogHeader>

        {/* Content */}
        <div className="px-6 py-4 space-y-6 max-h-[calc(90vh-140px)] overflow-y-auto">
          {/* Basic Info */}
          <FormSection>
            <FormField
              id="matrixName"
              label="Chain Name"
              error={errors.matrixName}
            >
              <Input
                id="matrixName"
                value={matrixName}
                onChange={(e) => setMatrixName(e.target.value)}
                placeholder="e.g., ₹5L-10L Budgeted"
                className={`h-8 text-sm ${errors.matrixName ? 'border-destructive' : ''}`}
              />
            </FormField>

            <FormField
              id="matrixDescription"
              label="Description"
              optional
            >
              <Input
                id="matrixDescription"
                value={matrixDescription}
                onChange={(e) => setMatrixDescription(e.target.value)}
                placeholder="Brief description of this approval rule"
                className="h-8 text-sm"
              />
            </FormField>
          </FormSection>

          {/* Conditions */}
          <FormSection title="Conditions">
            <div className="grid grid-cols-3 gap-3">
              <FormField
                id="amountMin"
                label="Min Amount"
                error={errors.amountMin}
              >
                <div className="relative">
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">₹</span>
                  <Input
                    id="amountMin"
                    type="number"
                    value={amountMin}
                    onChange={(e) => setAmountMin(e.target.value)}
                    placeholder="0"
                    className={`h-8 text-sm pl-6 ${errors.amountMin ? 'border-destructive' : ''}`}
                  />
                </div>
              </FormField>

              <FormField
                id="amountMax"
                label="Max Amount"
                optional
                error={errors.amountMax}
              >
                <div className="relative">
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">₹</span>
                  <Input
                    id="amountMax"
                    type="number"
                    value={amountMax}
                    onChange={(e) => setAmountMax(e.target.value)}
                    placeholder="∞"
                    className={`h-8 text-sm pl-6 ${errors.amountMax ? 'border-destructive' : ''}`}
                  />
                </div>
              </FormField>

              <FormField
                id="category"
                label="Category"
              >
                <Select value={category} onValueChange={(value) => setCategory(value as 'budgeted' | 'unbudgeted' | 'cross_util')}>
                  <SelectTrigger id="category" className="h-8 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="budgeted">Budgeted</SelectItem>
                    <SelectItem value="unbudgeted">Unbudgeted</SelectItem>
                    <SelectItem value="cross_util">Cross-Utilization</SelectItem>
                  </SelectContent>
                </Select>
              </FormField>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <FormField
                id="priority"
                label="Priority"
                helpText="1-100, higher checked first"
                className="col-span-1"
              >
                <Input
                  id="priority"
                  type="number"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  placeholder="50"
                  min="1"
                  max="100"
                  className="h-8 text-sm"
                />
              </FormField>
            </div>
          </FormSection>

          {/* Approval Levels */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-semibold text-foreground">Approval Sequence</h4>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={addLevel}
                className="h-7 text-xs"
              >
                <Plus className="h-3 w-3 mr-1" />
                Add Level
              </Button>
            </div>

            <div className="space-y-2">
              {approvalLevels.map((level, index) => (
                <div
                  key={index}
                  className="flex items-start gap-2 p-3 rounded-md border border-border/50 bg-muted/20 hover:bg-muted/30 transition-colors"
                >
                  <div className="flex items-center gap-2 flex-1">
                    <div className="flex items-center justify-center w-6 h-6 rounded-full bg-background border border-border/50">
                      <span className="text-[10px] font-medium text-muted-foreground">{level.level}</span>
                    </div>

                    <div className="flex-1 space-y-2">
                      {/* Cross-utilization specific fields */}
                      {category === 'cross_util' && (
                        <>
                          <div className="grid grid-cols-2 gap-2">
                            <div className="space-y-1">
                              <Label className="text-[10px] font-medium text-muted-foreground">Step Name</Label>
                              <Input
                                value={level.name || ''}
                                onChange={(e) => updateLevel(index, 'name', e.target.value)}
                                placeholder="e.g., Source HOD Review"
                                className="h-7 text-xs"
                              />
                            </div>

                            <div className="space-y-1">
                              <Label className="text-[10px] font-medium text-muted-foreground">Step Type</Label>
                              <Select
                                value={level.step_type || ''}
                                onValueChange={(value) => updateLevel(index, 'step_type', value)}
                              >
                                <SelectTrigger className="h-7 text-xs">
                                  <SelectValue placeholder="Select type" />
                                </SelectTrigger>
                                <SelectContent>
                                  {STEP_TYPES.map((type) => (
                                    <SelectItem key={type.value} value={type.value} className="text-xs">
                                      {type.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <div className="space-y-1">
                              <Label className="text-[10px] font-medium text-muted-foreground">Resolver</Label>
                              <Select
                                value={level.resolver || ''}
                                onValueChange={(value) => updateLevel(index, 'resolver', value)}
                              >
                                <SelectTrigger className="h-7 text-xs">
                                  <SelectValue placeholder="Select resolver" />
                                </SelectTrigger>
                                <SelectContent>
                                  {RESOLVERS.map((resolver) => (
                                    <SelectItem key={resolver.value} value={resolver.value} className="text-xs">
                                      {resolver.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>

                            <div className="space-y-1">
                              <Label className="text-[10px] font-medium text-muted-foreground">When</Label>
                              <Select
                                value={level.when || 'always'}
                                onValueChange={(value) => updateLevel(index, 'when', value)}
                              >
                                <SelectTrigger className="h-7 text-xs">
                                  <SelectValue placeholder="Select condition" />
                                </SelectTrigger>
                                <SelectContent>
                                  {WHEN_CONDITIONS.map((condition) => (
                                    <SelectItem key={condition.value} value={condition.value} className="text-xs">
                                      {condition.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          </div>

                          {/* Custom condition input */}
                          {level.when === 'custom' && (
                            <div className="space-y-1">
                              <Label className="text-[10px] font-medium text-muted-foreground">Custom Condition Expression</Label>
                              <Input
                                value={level.when || ''}
                                onChange={(e) => updateLevel(index, 'when', e.target.value)}
                                placeholder="e.g., request.type == 'external'"
                                className="h-7 text-xs font-mono"
                              />
                            </div>
                          )}

                          <div className="space-y-1">
                            <Label className="text-[10px] font-medium text-muted-foreground">Description</Label>
                            <Input
                              value={level.description || ''}
                              onChange={(e) => updateLevel(index, 'description', e.target.value)}
                              placeholder="Brief description of this step"
                              className="h-7 text-xs"
                            />
                          </div>

                          <div className="space-y-1">
                            <Label className="text-[10px] font-medium text-muted-foreground">Note (optional)</Label>
                            <Input
                              value={level.note || ''}
                              onChange={(e) => updateLevel(index, 'note', e.target.value)}
                              placeholder="Additional notes"
                              className="h-7 text-xs"
                            />
                          </div>
                        </>
                      )}

                      {/* Standard fields for all categories */}
                      <div className="grid grid-cols-2 gap-2">
                        <div className="space-y-1">
                          <Label className="text-[10px] font-medium text-muted-foreground">Business Role</Label>
                          <Select
                            value={level.business_role_code}
                            onValueChange={(value) => updateLevel(index, 'business_role_code', value)}
                          >
                            <SelectTrigger className={`h-7 text-xs ${errors[`level_${index}`] ? 'border-destructive' : ''}`}>
                              <SelectValue placeholder="Select role" />
                            </SelectTrigger>
                            <SelectContent>
                              {businessRoles?.map((role) => (
                                <SelectItem key={role.code} value={role.code} className="text-xs">
                                  {role.code}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          {errors[`level_${index}`] && (
                            <p className="text-[10px] text-destructive">{errors[`level_${index}`]}</p>
                          )}
                        </div>

                        <div className="space-y-1">
                          <Label className="text-[10px] font-medium text-muted-foreground">SLA (hours)</Label>
                          <Input
                            type="number"
                            value={level.sla_hours || 24}
                            onChange={(e) => updateLevel(index, 'sla_hours', parseInt(e.target.value))}
                            placeholder="24"
                            min="1"
                            className="h-7 text-xs"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {approvalLevels.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive"
                      onClick={() => removeLevel(index)}
                    >
                      <X className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              ))}
            </div>

            <p className="text-[11px] text-muted-foreground">
              Proposals must be approved in sequential order, from level 1 onwards.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-border/50 flex items-center justify-end gap-2">
          <Button
            variant="ghost"
            onClick={handleClose}
            disabled={createMatrixMutation.isPending}
            className="h-8 text-xs"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={createMatrixMutation.isPending}
            className="h-8 text-xs"
          >
            {createMatrixMutation.isPending ? 'Creating...' : 'Create Chain'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
