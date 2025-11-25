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
  Select,
  FormField,
  FormSection,
  RadioGroupField,
  Checkbox,
} from '@synteraiq/design-system';
import { Plus } from 'lucide-react';
import { useCreateApprovalMatrix } from '../../api/useCreateApprovalMatrix';
import { useFetchBusinessRoles } from '@/src/features/platform/business-roles/api/useFetchBusinessRoles';
import { usePlaybookFromRoute } from '@/src/features/platform/playbooks/hooks/usePlaybookFromRoute';
import { useAmountFieldLabels } from '@/src/hooks/useAmountFieldLabels';
import type { ApprovalLevelData, ApprovalMatrixConditions } from '../../model/types';
import { ApprovalLevelItem } from '../shared/ApprovalLevelItem';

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
  const { data: businessRolesResponse } = useFetchBusinessRoles({ page_size: 100 });
  const businessRoles = businessRolesResponse?.items || [];
  const { currencySymbol, formatAmountLabel } = useAmountFieldLabels();

  // Form state
  const [matrixName, setMatrixName] = useState('');
  const [matrixDescription, setMatrixDescription] = useState('');
  const [amountMin, setAmountMin] = useState('0');
  const [amountMax, setAmountMax] = useState('');
  const [category, setCategory] = useState<'budgeted' | 'unbudgeted'>('budgeted');
  const [requiresCrossUtil, setRequiresCrossUtil] = useState(false);
  const [approvalLevels, setApprovalLevels] = useState<ApprovalLevelData[]>([
    { level: 1, business_role_id: '', business_role_code: '', sla_hours: 24, can_delegate: false }
  ]);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const createMatrixMutation = useCreateApprovalMatrix();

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

    if (!matrixName.trim()) newErrors.matrixName = 'Required';
    if (!amountMin || parseFloat(amountMin) < 0) newErrors.amountMin = 'Required';
    if (amountMax && parseFloat(amountMax) < parseFloat(amountMin)) {
      newErrors.amountMax = 'Must be > min';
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
    if (!validate()) return;

    try {
      const conditions: ApprovalMatrixConditions = {
        amount_min: parseFloat(amountMin),
        category,
      };

      if (amountMax) {
        conditions.amount_max = parseFloat(amountMax);
      }

      if (category === 'budgeted') {
        conditions.requires_cross_util = requiresCrossUtil;
      } else {
        delete conditions.requires_cross_util;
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
          priority: 50, // Default medium priority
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
    setAmountMin('0');
    setAmountMax('');
    setCategory('budgeted');
    setRequiresCrossUtil(false);
    setApprovalLevels([
      { level: 1, business_role_id: '', business_role_code: '', sla_hours: 24, can_delegate: false }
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
                placeholder={`e.g., ${currencySymbol}5L-10L Budgeted`}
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
            {category === 'budgeted' && (
              <div className="flex items-center gap-2 pt-2">
                <Checkbox
                  id="requiresCrossUtil"
                  checked={requiresCrossUtil}
                  onCheckedChange={(checked) => setRequiresCrossUtil(Boolean(checked))}
                  className="h-4 w-4"
                />
                <label htmlFor="requiresCrossUtil" className="text-xs text-muted-foreground">
                  Applies only when cross-utilization is enabled
                </label>
              </div>
            )}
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
