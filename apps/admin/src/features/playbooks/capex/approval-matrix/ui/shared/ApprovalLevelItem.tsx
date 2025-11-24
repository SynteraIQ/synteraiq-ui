/**
 * ApprovalLevelItem Component
 *
 * Shared component for rendering a single approval level in Create/Edit dialogs
 */

import { Button, Input, Select, FormField, FormSection } from '@synteraiq/design-system';
import { X } from 'lucide-react';
import { useTimeFieldLabel } from '@/src/hooks/useTimeFieldLabel';
import type { ApprovalLevelData } from '../../model/types';
import { RESOLVERS, WHEN_CONDITIONS } from '../../model/constants';

interface BusinessRole {
  code: string;
  name: string;
}

interface ApprovalLevelItemProps {
  level: ApprovalLevelData;
  index: number;
  category: 'budgeted' | 'unbudgeted' | 'cross_util';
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
                options={businessRoles?.map(role => ({ value: role.code, label: role.code })) || []}
                value={level.business_role_code}
                onValueChange={(value) => onUpdate(index, 'business_role_code', value)}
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

          {/* Cross-utilization specific fields */}
          {category === 'cross_util' && (
            <FormSection className="space-y-2">
              <FormField id={`name-${index}`} label="Step Name" helpText="Human-readable name">
                <Input
                  value={level.name || ''}
                  onChange={(e) => onUpdate(index, 'name', e.target.value)}
                  placeholder="e.g., Source HOD Approval"
                  className="h-7 text-xs"
                />
              </FormField>

              <div className="grid grid-cols-2 gap-2">
                <FormField id={`resolver-${index}`} label="Resolver" helpText="Who resolves this step">
                  <Select
                    options={RESOLVERS}
                    value={level.resolver || ''}
                    onValueChange={(value) => onUpdate(index, 'resolver', value)}
                    placeholder="Select resolver"
                    size="sm"
                  />
                </FormField>

                <FormField id={`when-${index}`} label="When" helpText="Execution condition">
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

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id={`can-edit-allocations-${index}`}
                  checked={level.can_edit_allocations || false}
                  onChange={(e) => onUpdate(index, 'can_edit_allocations', e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <label htmlFor={`can-edit-allocations-${index}`} className="text-xs text-gray-700">
                  Allow Budget Allocation (shows "Approve & Allocate" button)
                </label>
              </div>
            </FormSection>
          )}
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
