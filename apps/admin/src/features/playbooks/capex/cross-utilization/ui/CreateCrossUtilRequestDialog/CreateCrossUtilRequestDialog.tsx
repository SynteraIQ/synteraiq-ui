/**
 * CreateCrossUtilRequestDialog Component
 * 
 * Dialog for creating new cross-utilization requests
 */

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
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
} from '@synteraiq/design-system';
import { useRequiredSlug } from '@/src/features/platform/common/providers/SlugContext';
import { useCreateCrossUtilRequest } from '../../api/useCreateCrossUtilRequest';
import { formatCurrency } from '@/src/features/platform/common/utils/format';
import type { EntityType, CrossUtilizationType } from '../../model/types';
import { useCurrencySymbol } from '@/src/features/platform/account/hooks/useAccountSettings';

interface CreateCrossUtilRequestDialogProps {
  isOpen: boolean;
  onClose: () => void;
  // Pre-filled context
  workspaceId: string;
  playbookId: string;
  triggeringEntityType: EntityType;
  triggeringEntityId: string;
  triggeringEntityName?: string;
  requestingEntityType: EntityType;
  requestingEntityId: string;
  requestingEntityName?: string;
  // Optional pre-fill
  suggestedAmount?: number;
}

export const CreateCrossUtilRequestDialog = ({
  isOpen,
  onClose,
  workspaceId,
  playbookId,
  triggeringEntityType,
  triggeringEntityId,
  triggeringEntityName,
  requestingEntityType,
  requestingEntityId,
  requestingEntityName,
  suggestedAmount,
}: CreateCrossUtilRequestDialogProps) => {
  const router = useRouter();
  const { slug } = useRequiredSlug();
  const createMutation = useCreateCrossUtilRequest();
  const currencySymbol = useCurrencySymbol();

  const [type, setType] = useState<CrossUtilizationType>('internal');
  const [requestedAmount, setRequestedAmount] = useState(suggestedAmount?.toString() || '');
  const [justification, setJustification] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Validation
  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    const amount = parseFloat(requestedAmount);
    if (isNaN(amount) || amount <= 0) {
      newErrors.requestedAmount = 'Please enter a valid amount greater than 0';
    }

    if (justification.trim().length < 10) {
      newErrors.justification = 'Justification must be at least 10 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle submit
  const handleSubmit = async () => {
    if (!validate()) return;

    try {
      const request = await createMutation.mutateAsync({
        workspace_id: workspaceId,
        playbook_id: playbookId,
        triggering_entity_type: triggeringEntityType,
        triggering_entity_id: triggeringEntityId,
        requesting_entity_type: requestingEntityType,
        requesting_entity_id: requestingEntityId,
        type,
        requested_amount: parseFloat(requestedAmount),
        justification: justification.trim(),
      });

      // Navigate to allocate budgets
      router.push(`/${slug}/finance/cross-utilization/${request.id}`);
      onClose();
    } catch (error) {
      console.error('Failed to create request:', error);
      setErrors({ submit: 'Failed to create request. Please try again.' });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader className="pb-4 border-b">
          <DialogTitle className="text-base font-semibold">
            Create Cross-Utilization Request
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 pt-4">
          {/* Context Info */}
          <div className="bg-muted/50 p-3 rounded-md space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">From:</span>
              <span className="font-medium">{triggeringEntityName || triggeringEntityType}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">For:</span>
              <span className="font-medium">{requestingEntityName || requestingEntityType}</span>
            </div>
          </div>

          {/* Type Selection */}
          <div className="space-y-2">
            <Label>Request Type</Label>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setType('internal')}
                className={`flex-1 py-3 px-4 rounded-md border text-sm font-medium transition-colors ${
                  type === 'internal'
                    ? 'bg-blue-50 border-blue-200 text-blue-700'
                    : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                }`}
              >
                <div className="font-semibold">Internal</div>
                <div className="text-xs text-muted-foreground mt-1">
                  Within same department/workspace
                </div>
              </button>
              <button
                type="button"
                onClick={() => setType('external')}
                className={`flex-1 py-3 px-4 rounded-md border text-sm font-medium transition-colors ${
                  type === 'external'
                    ? 'bg-purple-50 border-purple-200 text-purple-700'
                    : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                }`}
              >
                <div className="font-semibold">External</div>
                <div className="text-xs text-muted-foreground mt-1">
                  Across different departments
                </div>
              </button>
            </div>
          </div>

          {/* Requested Amount */}
          <div className="space-y-2">
            <Label htmlFor="requested-amount">
              Requested Amount <span className="text-destructive">*</span>
            </Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                {currencySymbol}
              </span>
              <Input
                id="requested-amount"
                type="number"
                className="h-9 pl-7"
                placeholder="0"
                value={requestedAmount}
                onChange={(e) => setRequestedAmount(e.target.value)}
              />
            </div>
            {errors.requestedAmount && (
              <p className="text-xs text-destructive">{errors.requestedAmount}</p>
            )}
            {requestedAmount && !isNaN(parseFloat(requestedAmount)) && (
              <p className="text-xs text-muted-foreground">
                {formatCurrency(parseFloat(requestedAmount))}
              </p>
            )}
          </div>

          {/* Justification */}
          <div className="space-y-2">
            <Label htmlFor="justification">
              Justification <span className="text-destructive">*</span>
            </Label>
            <Textarea
              id="justification"
              className="min-h-[100px] text-sm"
              placeholder="Explain why this budget reallocation is needed..."
              value={justification}
              onChange={(e) => setJustification(e.target.value)}
            />
            <div className="flex items-center justify-between text-xs">
              {errors.justification && (
                <p className="text-destructive">{errors.justification}</p>
              )}
              <p className="text-muted-foreground ml-auto">
                {justification.length} / 10 min
              </p>
            </div>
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
            {createMutation.isPending ? 'Creating...' : 'Create Request'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

