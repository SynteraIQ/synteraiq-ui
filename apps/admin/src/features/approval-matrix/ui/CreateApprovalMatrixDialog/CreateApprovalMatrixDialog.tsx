/**
 * CreateApprovalMatrixDialog Component
 * 
 * Two-step wizard to create an approval matrix:
 * Step 1: Select or create approval chain
 * Step 2: Define conditions (amount range, budget status)
 */

'use client';

import { useState } from 'react';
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
import { ChevronRight, ChevronLeft, Plus, X } from 'lucide-react';
import { useCreateApprovalChain } from '../../api/useCreateApprovalChain';
import { useCreateApprovalMatrix } from '../../api/useCreateApprovalMatrix';
import type { ApprovalChain, ApprovalLevelRequest } from '../../model/types';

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
  // Step state
  const [step, setStep] = useState<1 | 2>(1);
  
  // Step 1: Chain selection/creation
  const [chainMode, setChainMode] = useState<'existing' | 'new'>('existing');
  const [selectedChainId, setSelectedChainId] = useState('');
  const [newChainName, setNewChainName] = useState('');
  const [newChainDescription, setNewChainDescription] = useState('');
  const [levels, setLevels] = useState<ApprovalLevelRequest[]>([
    { level_order: 1, role_code: 'GM', role_title: 'General Manager', can_delegate: false },
  ]);
  
  // Step 2: Matrix configuration
  const [matrixName, setMatrixName] = useState('');
  const [matrixDescription, setMatrixDescription] = useState('');
  const [amountMin, setAmountMin] = useState('');
  const [amountMax, setAmountMax] = useState('');
  const [isBudgeted, setIsBudgeted] = useState<'yes' | 'no' | 'any'>('any');
  const [priority, setPriority] = useState('50');
  
  const [errors, setErrors] = useState<Record<string, string>>({});

  const createChainMutation = useCreateApprovalChain();
  const createMatrixMutation = useCreateApprovalMatrix();

  // Add level
  const handleAddLevel = () => {
    const nextOrder = levels.length + 1;
    setLevels([...levels, {
      level_order: nextOrder,
      role_code: '',
      role_title: '',
      can_delegate: false,
    }]);
  };

  // Remove level
  const handleRemoveLevel = (index: number) => {
    if (levels.length > 1) {
      setLevels(levels.filter((_, i) => i !== index));
    }
  };

  // Update level
  const handleUpdateLevel = (index: number, field: string, value: any) => {
    const updated = [...levels];
    updated[index] = { ...updated[index], [field]: value };
    setLevels(updated);
  };

  // Validate Step 1
  const validateStep1 = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (chainMode === 'existing' && !selectedChainId) {
      newErrors.selectedChainId = 'Please select an approval chain';
    }

    if (chainMode === 'new') {
      if (!newChainName.trim()) {
        newErrors.newChainName = 'Chain name is required';
      }
      
      const invalidLevels = levels.filter(l => !l.role_code || !l.role_title);
      if (invalidLevels.length > 0) {
        newErrors.levels = 'All levels must have role code and title';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Validate Step 2
  const validateStep2 = (): boolean => {
    const newErrors: Record<string, string> = {};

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

  // Handle Step 1 Next
  const handleStep1Next = () => {
    if (validateStep1()) {
      setStep(2);
    }
  };

  // Handle final submit
  const handleSubmit = async () => {
    if (!validateStep2()) return;

    try {
      let chainId = selectedChainId;

      // Create new chain if needed
      if (chainMode === 'new') {
        const newChain = await createChainMutation.mutateAsync({
          name: newChainName,
          description: newChainDescription || undefined,
          levels: levels.map((l, idx) => ({
            ...l,
            level_order: idx + 1,  // Ensure sequential
          })),
        });
        chainId = newChain.id;
      }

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
        approval_chain_id: chainId,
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
    setStep(1);
    setChainMode('existing');
    setSelectedChainId('');
    setNewChainName('');
    setNewChainDescription('');
    setLevels([{ level_order: 1, role_code: 'GM', role_title: 'General Manager', can_delegate: false }]);
    setMatrixName('');
    setMatrixDescription('');
    setAmountMin('');
    setAmountMax('');
    setIsBudgeted('any');
    setPriority('50');
    setErrors({});
    onClose();
  };

  const isPending = createChainMutation.isPending || createMatrixMutation.isPending;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader className="pb-4 border-b">
          <DialogTitle className="text-base font-semibold">
            Create Approval Matrix - Step {step} of 2
          </DialogTitle>
          <p className="text-xs text-muted-foreground mt-1.5">
            {step === 1 ? 'Select or create an approval chain' : 'Define conditions for when to apply this chain'}
          </p>
        </DialogHeader>

        {/* Step 1: Chain Selection/Creation */}
        {step === 1 && (
          <div className="space-y-4 pt-4">
            {/* Mode Selection */}
            <div className="space-y-2">
              <Label>Approval Chain</Label>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant={chainMode === 'existing' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setChainMode('existing')}
                  className="flex-1"
                >
                  Use Existing
                </Button>
                <Button
                  type="button"
                  variant={chainMode === 'new' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setChainMode('new')}
                  className="flex-1"
                >
                  Create New
                </Button>
              </div>
            </div>

            {/* Existing Chain Selection */}
            {chainMode === 'existing' && (
              <div className="space-y-2">
                <Label>Select Chain</Label>
                <Select value={selectedChainId} onValueChange={setSelectedChainId}>
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue placeholder="Choose an approval chain..." />
                  </SelectTrigger>
                  <SelectContent>
                    {existingChains.map((chain) => (
                      <SelectItem key={chain.id} value={chain.id} className="text-sm">
                        <div className="flex flex-col">
                          <span className="font-medium">{chain.name}</span>
                          <span className="text-xs text-muted-foreground">
                            {chain.levels.map(l => l.role_code).join(' → ')} ({chain.levels.length} levels)
                          </span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.selectedChainId && (
                  <p className="text-xs text-destructive">{errors.selectedChainId}</p>
                )}
              </div>
            )}

            {/* New Chain Creation */}
            {chainMode === 'new' && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Chain Name *</Label>
                  <Input
                    value={newChainName}
                    onChange={(e) => setNewChainName(e.target.value)}
                    placeholder="e.g., GM + VP Chain"
                    className="h-9 text-sm"
                  />
                  {errors.newChainName && (
                    <p className="text-xs text-destructive">{errors.newChainName}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>Description</Label>
                  <Input
                    value={newChainDescription}
                    onChange={(e) => setNewChainDescription(e.target.value)}
                    placeholder="Optional description"
                    className="h-9 text-sm"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>Approval Levels</Label>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleAddLevel}
                      className="h-7 text-xs"
                    >
                      <Plus className="h-3 w-3 mr-1" />
                      Add Level
                    </Button>
                  </div>
                  
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {levels.map((level, index) => (
                      <div key={index} className="flex items-start gap-2 p-3 border rounded-lg">
                        <div className="flex-1 space-y-2">
                          <div className="flex items-center gap-2">
                            <Badge variant="secondary" className="text-xs">Level {index + 1}</Badge>
                            {levels.length > 1 && (
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => handleRemoveLevel(index)}
                                className="h-5 w-5 p-0 ml-auto"
                              >
                                <X className="h-3 w-3" />
                              </Button>
                            )}
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <Input
                              value={level.role_code}
                              onChange={(e) => handleUpdateLevel(index, 'role_code', e.target.value.toUpperCase())}
                              placeholder="Code (e.g., GM)"
                              className="h-8 text-xs"
                            />
                            <Input
                              value={level.role_title}
                              onChange={(e) => handleUpdateLevel(index, 'role_title', e.target.value)}
                              placeholder="Title (e.g., General Manager)"
                              className="h-8 text-xs"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  {errors.levels && (
                    <p className="text-xs text-destructive">{errors.levels}</p>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Step 2: Matrix Configuration */}
        {step === 2 && (
          <div className="space-y-4 pt-4">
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

            <div className="space-y-2">
              <Label>Description</Label>
              <Input
                value={matrixDescription}
                onChange={(e) => setMatrixDescription(e.target.value)}
                placeholder="Optional description"
                className="h-9 text-sm"
              />
            </div>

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
        )}

        <DialogFooter className="pt-4 border-t">
          {step === 1 ? (
            <>
              <Button
                variant="outline"
                onClick={handleClose}
                className="h-9 text-sm"
                disabled={isPending}
              >
                Cancel
              </Button>
              <Button
                onClick={handleStep1Next}
                className="h-9 text-sm gap-2"
                disabled={isPending}
              >
                Next: Conditions
                <ChevronRight className="h-4 w-4" />
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="outline"
                onClick={() => setStep(1)}
                className="h-9 text-sm gap-2"
                disabled={isPending}
              >
                <ChevronLeft className="h-4 w-4" />
                Back
              </Button>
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
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

