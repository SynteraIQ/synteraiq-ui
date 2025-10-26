/**
 * CreateApprovalMatrixDialog Component
 * 
 * Simplified dialog to create an approval matrix:
 * - Select existing approval chain
 * - Define conditions (amount range, budget status)
 * 
 * Note: Chains must be created via the Approval Chains page
 */

'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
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
  Badge
} from '@synteraiq/design-system';
import { ExternalLink } from 'lucide-react';
import { useCreateApprovalMatrix } from '../../api/useCreateApprovalMatrix';
import { useRequiredSlug } from '@/src/providers/SlugContext';
import type { ApprovalChain } from '../../model/types';

interface CreateApprovalMatrixDialogProps {
  isOpen: boolean;
  onClose: () => void;
  existingChains: ApprovalChain[];
}

export const CreateApprovalMatrixDialog = ({
  isOpen,
  onClose,
  existingChains,
}: CreateApprovalMatrixDialogProps) => {
  const { slug } = useRequiredSlug();
  const router = useRouter();
  const searchParams = useSearchParams();
  
  // Form state
  const [selectedChainId, setSelectedChainId] = useState('');
  const [matrixName, setMatrixName] = useState('');
  const [matrixDescription, setMatrixDescription] = useState('');
  const [amountMin, setAmountMin] = useState('');
  const [amountMax, setAmountMax] = useState('');
  const [isBudgeted, setIsBudgeted] = useState<'yes' | 'no' | 'any'>('any');
  const [priority, setPriority] = useState('50');
  
  const [errors, setErrors] = useState<Record<string, string>>({});

  const createMatrixMutation = useCreateApprovalMatrix();

  // Validate
  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!selectedChainId) {
      newErrors.selectedChainId = 'Please select an approval chain';
    }

    if (!matrixName.trim()) {
      newErrors.matrixName = 'Matrix name is required';
    }

    if (!amountMin || parseFloat(amountMin) < 0) {
      newErrors.amountMin = 'Valid minimum amount required';
    }

    if (amountMax && parseFloat(amountMax) < parseFloat(amountMin)) {
      newErrors.amountMax = 'Maximum must be greater than minimum';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle submit
  const handleSubmit = async () => {
    if (!validate()) return;

    try {
      // Build conditions
      const conditions: Record<string, any> = {
        amount_min: parseFloat(amountMin),
      };
      
      if (amountMax) {
        conditions.amount_max = parseFloat(amountMax);
      }
      
      if (isBudgeted !== 'any') {
        conditions.is_budgeted = isBudgeted === 'yes';
      }

      // Create matrix
      await createMatrixMutation.mutateAsync({
        name: matrixName,
        description: matrixDescription || undefined,
        conditions,
        approval_chain_id: selectedChainId,
        priority: parseInt(priority),
        is_active: true,
      });

      // Reset and close
      handleClose();
    } catch (error) {
      // Error handled by mutation
    }
  };

  const handleClose = () => {
    setSelectedChainId('');
    setMatrixName('');
    setMatrixDescription('');
    setAmountMin('');
    setAmountMax('');
    setIsBudgeted('any');
    setPriority('50');
    setErrors({});
    onClose();
  };

  const handleNavigateToChains = () => {
    const query = searchParams.toString();
    router.push(`/${slug}/finance/capex/approval-chains${query ? `?${query}` : ''}`);
    handleClose();
  };

  const isPending = createMatrixMutation.isPending;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader className="pb-4 border-b">
          <DialogTitle className="text-base font-semibold">
            Create Approval Matrix
          </DialogTitle>
          <p className="text-xs text-muted-foreground mt-1.5">
            Apply an existing approval chain to specific conditions
          </p>
        </DialogHeader>

        <div className="space-y-4 pt-4">
          {/* Chain Selection */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Approval Chain *</Label>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleNavigateToChains}
                className="h-7 text-xs gap-1 text-blue-600 hover:text-blue-700"
              >
                <ExternalLink className="h-3 w-3" />
                Manage Chains
              </Button>
            </div>
            <Select value={selectedChainId} onValueChange={setSelectedChainId}>
              <SelectTrigger className="h-9 text-sm">
                <SelectValue placeholder="Choose an approval chain..." />
              </SelectTrigger>
              <SelectContent>
                {existingChains.length === 0 ? (
                  <div className="p-2 text-center text-xs text-muted-foreground">
                    No chains available. Create one first.
                  </div>
                ) : (
                  existingChains.map((chain) => (
                    <SelectItem key={chain.id} value={chain.id} className="text-sm">
                      <div className="flex flex-col">
                        <span className="font-medium">{chain.name}</span>
                        <span className="text-xs text-muted-foreground">
                          {chain.levels.map(l => l.business_role?.code || 'Unknown').join(' → ')} ({chain.levels.length} levels)
                        </span>
                      </div>
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
            {errors.selectedChainId && (
              <p className="text-xs text-destructive">{errors.selectedChainId}</p>
            )}
          </div>

          {/* Matrix Name */}
          <div className="space-y-2">
            <Label>Matrix Name *</Label>
            <Input
              value={matrixName}
              onChange={(e) => setMatrixName(e.target.value)}
              placeholder="e.g., Budgeted ₹5-10L"
              className="h-9 text-sm"
            />
            {errors.matrixName && (
              <p className="text-xs text-destructive">{errors.matrixName}</p>
            )}
          </div>

          {/* Matrix Description */}
          <div className="space-y-2">
            <Label>Description</Label>
            <Input
              value={matrixDescription}
              onChange={(e) => setMatrixDescription(e.target.value)}
              placeholder="Optional description"
              className="h-9 text-sm"
            />
          </div>

          {/* Amount Range */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Min Amount (₹) *</Label>
              <Input
                type="number"
                value={amountMin}
                onChange={(e) => setAmountMin(e.target.value)}
                placeholder="0"
                className="h-9 text-sm"
                min="0"
              />
              {errors.amountMin && (
                <p className="text-xs text-destructive">{errors.amountMin}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Max Amount (₹)</Label>
              <Input
                type="number"
                value={amountMax}
                onChange={(e) => setAmountMax(e.target.value)}
                placeholder="Leave empty for unlimited"
                className="h-9 text-sm"
                min="0"
              />
              {errors.amountMax && (
                <p className="text-xs text-destructive">{errors.amountMax}</p>
              )}
            </div>
          </div>

          {/* Budget Status */}
          <div className="space-y-2">
            <Label>Budget Status</Label>
            <Select value={isBudgeted} onValueChange={(v) => setIsBudgeted(v as any)}>
              <SelectTrigger className="h-9 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="any" className="text-sm">Any (Budgeted or Unbudgeted)</SelectItem>
                <SelectItem value="yes" className="text-sm">Budgeted Only</SelectItem>
                <SelectItem value="no" className="text-sm">Unbudgeted Only</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Priority */}
          <div className="space-y-2">
            <Label>Priority (1-100)</Label>
            <Input
              type="number"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              placeholder="50"
              className="h-9 text-sm"
              min="1"
              max="100"
            />
            <p className="text-xs text-muted-foreground">Higher priority = checked first</p>
          </div>
        </div>

        <DialogFooter className="pt-4 border-t">
          <Button
            variant="outline"
            onClick={handleClose}
            className="h-9 text-sm"
            disabled={isPending}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isPending}
            className="h-9 text-sm"
          >
            {isPending ? 'Creating...' : 'Create Matrix'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
