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
  RadioGroupField,
  Checkbox,
} from '@synteraiq/design-system';
import { Plus } from 'lucide-react';
import { useUpdateApprovalMatrix } from '../../api/useUpdateApprovalMatrix';
import { useFetchBusinessRoles } from '@/src/features/platform/business-roles/api/useFetchBusinessRoles';
import { useAmountFieldLabels } from '@/src/hooks/useAmountFieldLabels';
import type { ApprovalMatrix, ApprovalLevelData, ApprovalMatrixConditions } from '../../model/types';
import { parseOptionalWholeAmountMax, parseWholeAmountUnit } from '../../utils/wholeAmountLimits';
import { ApprovalLevelItem } from '../shared/ApprovalLevelItem';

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
  const { currencySymbol, formatAmountLabel, amountUnitName } = useAmountFieldLabels();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [amountMin, setAmountMin] = useState('0');
  const [amountMax, setAmountMax] = useState('');
  const [category, setCategory] = useState<'budgeted' | 'unbudgeted'>('budgeted');
  const [requiresCrossUtil, setRequiresCrossUtil] = useState(false);
  const [approvalLevels, setApprovalLevels] = useState<ApprovalLevelData[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const updateMutation = useUpdateApprovalMatrix();

  // Initialize form when matrix changes
  useEffect(() => {
    if (matrix) {
      setName(matrix.name);
      setDescription(matrix.description || '');

      const conditions = matrix.conditions || {};
      const minRaw = conditions.amount_min;
      setAmountMin(
        minRaw !== undefined && minRaw !== null ? String(Math.trunc(Number(minRaw))) : '0'
      );
      const maxRaw = conditions.amount_max;
      setAmountMax(
        maxRaw !== undefined && maxRaw !== null ? String(Math.trunc(Number(maxRaw))) : ''
      );

      // Determine category from conditions with backward compatibility
      const derivedCategory =
        (conditions.category as 'budgeted' | 'unbudgeted') ??
        (conditions.is_budgeted ? 'budgeted' : 'unbudgeted');
      setCategory(derivedCategory || 'budgeted');
      setRequiresCrossUtil(Boolean(conditions.requires_cross_util));

      setApprovalLevels(matrix.approval_levels || []);
    }
  }, [matrix]);

  useEffect(() => {
    if (!matrix || !businessRoles.length) return;
    setApprovalLevels((prev) =>
      prev.map((level) => {
        if (level.business_role_id || !level.business_role_code) {
          return level;
        }
        const match = businessRoles.find((role) => role.code === level.business_role_code);
        if (!match) return level;
        return { ...level, business_role_id: match.id };
      })
    );
  }, [businessRoles, matrix]);

  const addLevel = () => {
    const nextLevel = approvalLevels.length + 1;
    setApprovalLevels([
      ...approvalLevels,
      { level: nextLevel, business_role_id: '', business_role_code: '', sla_hours: 24, can_delegate: false }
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
    setApprovalLevels((prevLevels) => {
      const newLevels = [...prevLevels];
      newLevels[index] = { ...newLevels[index], [field]: value };
      return newLevels;
    });
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!name.trim()) newErrors.name = 'Required';

    const minParsed = parseWholeAmountUnit(amountMin);
    if (!minParsed.ok) {
      newErrors.amountMin = minParsed.message;
    }

    const maxParsed = parseOptionalWholeAmountMax(amountMax);
    if (!maxParsed.ok) {
      newErrors.amountMax = maxParsed.message;
    } else if (minParsed.ok && maxParsed.value !== null && maxParsed.value <= minParsed.value) {
      newErrors.amountMax = 'Must be greater than min (upper bound is exclusive when matching)';
    }

    approvalLevels.forEach((level, index) => {
      if (!level.business_role_id) {
        newErrors[`level_${index}`] = 'Select a business role';
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!matrix || !validate()) return;

    try {
      const minParsed = parseWholeAmountUnit(amountMin);
      const maxParsed = parseOptionalWholeAmountMax(amountMax);
      if (!minParsed.ok || !maxParsed.ok) return;
      if (maxParsed.value !== null && maxParsed.value <= minParsed.value) return;

      const conditions: ApprovalMatrixConditions = {
        amount_min: minParsed.value,
        category,
      };

      if (maxParsed.value !== null) {
        conditions.amount_max = maxParsed.value;
      }

      if (requiresCrossUtil) {
        conditions.requires_cross_util = true;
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

          {/* Type */}
          <FormSection title="Type">
            <RadioGroupField
              name="category"
              value={category}
              onValueChange={(value) => {
                setCategory(value as 'budgeted' | 'unbudgeted');
                setRequiresCrossUtil(false);
              }}
              options={[
                { value: 'budgeted', label: 'Budgeted' },
                { value: 'unbudgeted', label: 'Unbudgeted' },
              ]}
              direction="horizontal"
              required
            />
            <div className="flex items-center gap-2 pt-2">
              <Checkbox
                id="editRequiresCrossUtil"
                checked={requiresCrossUtil}
                onCheckedChange={(checked) => setRequiresCrossUtil(Boolean(checked))}
                className="h-4 w-4"
              />
              <label htmlFor="editRequiresCrossUtil" className="text-xs text-muted-foreground">
                Applies only when cross-utilization is enabled
              </label>
            </div>
          </FormSection>

          {/* Conditions */}
          <FormSection title="Amount Range">
            <p className="text-[11px] text-muted-foreground -mt-2 mb-2">
              Enter whole numbers only (in {amountUnitName}). Matching uses min inclusive and max exclusive
              (e.g. max 10 matches amounts under 10; use the next band starting at 10 for amounts from 10 upward).
            </p>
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
                    inputMode="numeric"
                    step={1}
                    min={0}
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
                    inputMode="numeric"
                    step={1}
                    min={0}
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
