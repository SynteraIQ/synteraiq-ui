/**
 * ApprovalLevelItem Component
 *
 * Shared component for rendering a single approval level in Create/Edit dialogs
 */

import { useMemo } from 'react';
import { Button, Input, Select, FormField, FormSection } from '@synteraiq/design-system';
import { X } from 'lucide-react';
import { useTimeFieldLabel } from '@/src/hooks/useTimeFieldLabel';
import type { ApprovalLevelData } from '../../model/types';
import { RESOLVERS, WHEN_CONDITIONS } from '../../model/constants';
import type { BusinessRole as PlatformBusinessRole } from '@/src/features/platform/business-roles/model/types';

type BusinessRole = Pick<PlatformBusinessRole, 'id' | 'code' | 'name' | 'scope'>;

interface ApprovalLevelItemProps {
  level: ApprovalLevelData;
  index: number;
  category: 'budgeted' | 'unbudgeted';
  businessRoles?: BusinessRole[];
  errors: Record<string, string>;
  canRemove: boolean;
  onUpdate: (index: number, field: keyof ApprovalLevelData, value: any) => void;
  onRemove: (index: number) => void;
}

export const ApprovalLevelItem = ({
  level,
  index,
  category,
  businessRoles,
  errors,
  canRemove,
  onUpdate,
  onRemove,
}: ApprovalLevelItemProps) => {
  const { formatTimeLabel } = useTimeFieldLabel();

  const selectedRoleId =
    level.business_role_id ||
    businessRoles?.find((role) => role.code === level.business_role_code)?.id ||
    '';

  const activeBusinessRole = useMemo(() => {
    if (!businessRoles || businessRoles.length === 0) return undefined;
    return (
      businessRoles.find((role) => role.id === selectedRoleId) ||
      businessRoles.find((role) => role.code === level.business_role_code)
    );
  }, [businessRoles, level.business_role_code, selectedRoleId]);

  const handleRoleChange = (value: string) => {
    const selectedRole = businessRoles?.find((role) => role.id === value);
    
    // Update all fields at once to avoid timing issues
    onUpdate(index, 'business_role_id', value);
    onUpdate(index, 'business_role_code', selectedRole?.code || '');
    
    // Default to 'role' resolver only if not already set (don't override user's choice)
    if (selectedRole && !level.resolver) {
      onUpdate(index, 'resolver', 'role');
    }
  };

  return (
    <div className="flex items-start gap-2 p-3 rounded-md border border-border/50 bg-muted/20 hover:bg-muted/30 transition-colors">
      <div className="flex items-center gap-2 flex-1">
        <div className="flex items-center justify-center w-6 h-6 rounded-full bg-background border border-border/50">
          <span className="text-[10px] font-medium text-muted-foreground">{level.level}</span>
        </div>

        <div className="flex-1 space-y-2">
          {/* Standard fields for all categories - Always first */}
          <div className="grid grid-cols-2 gap-2">
            <FormField id={`role-${index}`} label="Business Role" error={errors[`level_${index}`]}>
              <Select
                options={businessRoles?.map((role) => ({ value: role.id, label: role.code })) || []}
                value={selectedRoleId}
                onValueChange={handleRoleChange}
                placeholder="Select role"
                size="sm"
                className={errors[`level_${index}`] ? 'border-destructive' : ''}
              />
            </FormField>

            <FormField id={`sla-${index}`} label={formatTimeLabel('SLA (hours)')}>
              <Input
                type="number"
                list={`sla-options-${index}`}
                value={level.sla_hours || ''}
                onChange={(e) => {
                  const value = e.target.value;
                  onUpdate(index, 'sla_hours', value === '' ? null : parseInt(value));
                }}
                placeholder="24"
                min="1"
                className="h-7 text-xs"
              />
              <datalist id={`sla-options-${index}`}>
                <option value="24">24 hours (1 day)</option>
                <option value="48">48 hours (2 days)</option>
                <option value="72">72 hours (3 days)</option>
                <option value="96">96 hours (4 days)</option>
                <option value="120">120 hours (5 days)</option>
                <option value="168">168 hours (1 week)</option>
              </datalist>
            </FormField>
          </div>

          <FormSection className="space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <FormField
                id={`resolver-${index}`}
                label="Resolver"
                helpText="Who resolves this step (defaults based on role scope)"
              >
                <Select
                  options={RESOLVERS}
                  value={level.resolver || ''}
                  onValueChange={(value) => onUpdate(index, 'resolver', value)}
                  placeholder="Select resolver"
                  size="sm"
                />
              </FormField>

              <FormField id={`when-${index}`} label="When" helpText="Execution condition (optional)">
                <Select
                  options={WHEN_CONDITIONS}
                  value={level.when || 'always'}
                  onValueChange={(value) => onUpdate(index, 'when', value)}
                  placeholder="Select condition"
                  size="sm"
                />
              </FormField>
            </div>

            {level.when === 'custom' && (
              <FormField id={`custom-condition-${index}`} label="Custom Condition Expression">
                <Input
                  value={level.when || ''}
                  onChange={(e) => onUpdate(index, 'when', e.target.value)}
                  placeholder="e.g., request.type == 'external'"
                  className="h-7 text-xs font-mono"
                />
              </FormField>
            )}
          </FormSection>
        </div>
      </div>

      {canRemove && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive"
          onClick={() => onRemove(index)}
        >
          <X className="h-3.5 w-3.5" />
        </Button>
      )}
    </div>
  );
};
