import { useState, useEffect } from 'react';
import {
  Input,
  Button,
} from '@synteraiq/design-system';

/**
 * Props for the AutoApprovalConfigForm component
 */
export interface AutoApprovalConfigFormProps {
  /** Current label value */
  label: string;

  /** Current amount threshold */
  amount: number;

  /** Node ID for updating the node */
  nodeId: string;

  /** Callback when form is saved */
  onSave: (data: { label: string; amount: number }) => void;

  /** Callback when form is cancelled */
  onCancel: () => void;
}

/**
 * AutoApprovalConfigForm - Configuration form for auto approval nodes
 *
 * Features:
 * - Editable label/title
 * - Amount threshold input
 * - Save and Cancel buttons
 */
export function AutoApprovalConfigForm({
  label,
  amount,
  nodeId,
  onSave,
  onCancel,
}: AutoApprovalConfigFormProps) {
  const [labelValue, setLabelValue] = useState(label);
  const [amountValue, setAmountValue] = useState(amount);

  // Update local state when props change
  useEffect(() => {
    setLabelValue(label);
    setAmountValue(amount);
  }, [label, amount]);

  /**
   * Handle save button click
   */
  const handleSave = () => {
    onSave({
      label: labelValue,
      amount: amountValue,
    });
  };

  return (
    <div className="space-y-4 py-4">
      <div>
        <label className="text-sm font-medium text-foreground mb-2 block">
          Label
        </label>
        <Input
          value={labelValue}
          onChange={(e) => setLabelValue(e.target.value)}
          className="text-sm"
          placeholder="Enter label..."
        />
      </div>

      <div>
        <label className="text-sm font-medium text-foreground mb-2 block">
          Amount Threshold (₹)
        </label>
        <Input
          type="number"
          value={amountValue}
          onChange={(e) => setAmountValue(parseFloat(e.target.value) || 0)}
          className="text-sm"
          placeholder="Enter amount threshold..."
          min="0"
          step="1000"
        />
        <p className="text-xs text-muted-foreground mt-1">
          Automatically approve if amount is less than or equal to this threshold
        </p>
      </div>

      <div className="flex justify-end gap-2 pt-4">
        <Button
          size="sm"
          variant="outline"
          onClick={onCancel}
        >
          Cancel
        </Button>
        <Button
          size="sm"
          onClick={handleSave}
        >
          Save
        </Button>
      </div>
    </div>
  );
}
