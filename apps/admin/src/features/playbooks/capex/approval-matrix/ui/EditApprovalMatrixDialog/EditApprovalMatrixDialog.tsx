/**
 * EditApprovalMatrixDialog Component
 *
 * Linear-style minimal dialog for editing approval matrices
 */

'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  Button,
  Input,
  Select,
  FormField,
  FormSection,
  RadioGroupField
} from '@synteraiq/design-system';
import { Plus } from 'lucide-react';
import { useUpdateApprovalMatrix } from '../../api/useUpdateApprovalMatrix';
import { useFetchBusinessRoles } from '@/src/features/platform/business-roles/api/useFetchBusinessRoles';
import type { ApprovalMatrix, ApprovalLevelData } from '../../model/types';
import { ApprovalLevelItem } from '../shared/ApprovalLevelItem';
import { useApprovalAmountLabels } from '../../hooks/useApprovalAmountLabels';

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
  const params = useParams();
  const playbookSlug = (params?.playbookSlug as string) || 'capex';
  const workspaceSlug = (params as any)?.workspaceSlug as string | undefined;

  const { data: businessRolesResponse } = useFetchBusinessRoles({ page_size: 100 });
  const businessRoles = businessRolesResponse?.items || [];
  const { currencySymbol, formatAmountLabel } = useApprovalAmountLabels();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [amountMin, setAmountMin] = useState('');
  const [amountMax, setAmountMax] = useState('');
  const [category, setCategory] = useState<'budgeted' | 'unbudgeted' | 'cross_util'>('budgeted');
  const [approvalLevels, setApprovalLevels] = useState<ApprovalLevelData[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const updateMutation = useUpdateApprovalMatrix();

  // Initialize form when matrix changes
  useEffect(() => {
    if (matrix) {
      setName(matrix.name);
      setDescription(matrix.description || '');

      const conditions = matrix.conditions || {};
      setAmountMin(conditions.amount_min?.toString() || '0');
      setAmountMax(conditions.amount_max?.toString() || '');

      // Determine category from conditions
      if (conditions.workflow_type === 'cross_utilization') {
        setCategory('cross_util');
      } else {
        setCategory(conditions.is_budgeted ? 'budgeted' : 'unbudgeted');
      }

      setApprovalLevels(matrix.approval_levels || []);
    }
  }, [matrix]);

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

    if (!name.trim()) newErrors.name = 'Required';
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
    if (!matrix || !validate()) return;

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

      await updateMutation.mutateAsync({
        playbookSlug,
        workspaceSlug,
        id: matrix.id,
        data: {
          name,
          description: description || undefined,
          priority: matrix.priority || 50, // Keep existing or use default
          conditions,
          approval_levels: approvalLevels,
        },
      });
      handleClose();
    } catch (error) {
      console.error('Failed to update matrix:', error);
    }
  };

  const handleClose = () => {
    // Prevent closing while mutation is in progress
    if (updateMutation.isPending) return;

    setErrors({});
    onClose();
  };

  if (!matrix) return null;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl p-0 gap-0 border-border/50">
        {/* Header */}
        <DialogHeader className="px-6 py-4 border-b border-border/50">
          <DialogTitle className="text-sm font-medium">Edit Approval Chain</DialogTitle>
        </DialogHeader>

        {/* Content */}
        <div className="px-6 py-4 space-y-6 max-h-[calc(90vh-140px)] overflow-y-auto">
          {/* Basic Info */}
          <FormSection>
            <FormField
              id="matrixName"
              label="Chain Name"
              error={errors.name}
            >
              <Input
                id="matrixName"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={`e.g., ${currencySymbol}5L-10L Budgeted`}
                className={`h-8 text-sm ${errors.name ? 'border-destructive' : ''}`}
              />
            </FormField>

            <FormField
              id="matrixDescription"
              label="Description"
              optional
            >
              <Input
                id="matrixDescription"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief description of this approval rule"
                className="h-8 text-sm"
              />
            </FormField>
          </FormSection>

          {/* Workflow Type */}
          <FormSection title="Workflow Type">
            <RadioGroupField
              name="category"
              value={category}
              onValueChange={(value) => setCategory(value as 'budgeted' | 'unbudgeted' | 'cross_util')}
              options={[
                { value: 'budgeted', label: 'Budgeted' },
                { value: 'unbudgeted', label: 'Unbudgeted' },
                { value: 'cross_util', label: 'Cross-Utilization' },
              ]}
              direction="horizontal"
              required
            />
          </FormSection>

          {/* Conditions */}
          <FormSection title="Amount Range">
            <div className="grid grid-cols-2 gap-3">
              <FormField
                id="amountMin"
                label={formatAmountLabel('Min Amount')}
                error={errors.amountMin}
              >
                <div className="relative">
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">{currencySymbol}</span>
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
                label={formatAmountLabel('Max Amount')}
                optional
                error={errors.amountMax}
              >
                <div className="relative">
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">{currencySymbol}</span>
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
                <ApprovalLevelItem
                  key={index}
                  level={level}
                  index={index}
                  category={category}
                  businessRoles={businessRoles}
                  errors={errors}
                  canRemove={approvalLevels.length > 1}
                  onUpdate={updateLevel}
                  onRemove={removeLevel}
                />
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
            disabled={updateMutation.isPending}
            className="h-8 text-xs"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={updateMutation.isPending}
            className="h-8 text-xs"
          >
            {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
