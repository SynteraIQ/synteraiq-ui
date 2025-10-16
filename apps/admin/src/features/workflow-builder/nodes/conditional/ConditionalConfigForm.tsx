import { useState, useEffect } from 'react';
import {
  Input,
  Button,
  Select,
  Textarea,
} from '@synteraiq/design-system';
import { ConditionalNodeData, OPERATOR_OPTIONS } from './conditional-node.types';

/**
 * Props for the ConditionalConfigForm component
 */
export interface ConditionalConfigFormProps {
  /** Current label value */
  label: string;

  /** Current field */
  field: string;

  /** Current operator */
  operator: ConditionalNodeData['operator'];

  /** Current value */
  value: string | number;

  /** Current description */
  description?: string;

  /** Node ID for updating the node */
  nodeId: string;

  /** Callback when form is saved */
  onSave: (data: Omit<ConditionalNodeData, 'description'> & { description?: string }) => void;

  /** Callback when form is cancelled */
  onCancel: () => void;
}

/**
 * ConditionalConfigForm - Configuration form for conditional nodes
 *
 * Features:
 * - Editable label/title
 * - Field input
 * - Operator selection
 * - Value input
 * - Optional description
 * - Save and Cancel buttons
 */
export function ConditionalConfigForm({
  label,
  field,
  operator,
  value,
  description,
  nodeId,
  onSave,
  onCancel,
}: ConditionalConfigFormProps) {
  const [labelValue, setLabelValue] = useState(label);
  const [fieldValue, setFieldValue] = useState(field);
  const [operatorValue, setOperatorValue] = useState<ConditionalNodeData['operator']>(operator);
  const [valueInput, setValueInput] = useState<string>(String(value));
  const [descriptionValue, setDescriptionValue] = useState(description || '');

  // Update local state when props change
  useEffect(() => {
    setLabelValue(label);
    setFieldValue(field);
    setOperatorValue(operator);
    setValueInput(String(value));
    setDescriptionValue(description || '');
  }, [label, field, operator, value, description]);

  /**
   * Handle save button click
   */
  const handleSave = () => {
    // Try to parse as number, otherwise keep as string
    const parsedValue = !isNaN(Number(valueInput)) && valueInput.trim() !== ''
      ? Number(valueInput)
      : valueInput;

    onSave({
      label: labelValue,
      field: fieldValue,
      operator: operatorValue,
      value: parsedValue,
      description: descriptionValue || undefined,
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
          Field
        </label>
        <Input
          value={fieldValue}
          onChange={(e) => setFieldValue(e.target.value)}
          className="text-sm"
          placeholder="e.g., amount, status, approver..."
        />
        <p className="text-xs text-muted-foreground mt-1">
          The field name to evaluate in the condition
        </p>
      </div>

      <div>
        <label className="text-sm font-medium text-foreground mb-2 block">
          Operator
        </label>
        <Select
          options={OPERATOR_OPTIONS.map(opt => ({
            value: opt.value,
            label: opt.label,
          }))}
          value={operatorValue}
          onValueChange={(val) => setOperatorValue(val as ConditionalNodeData['operator'])}
          placeholder="Select operator..."
        />
      </div>

      <div>
        <label className="text-sm font-medium text-foreground mb-2 block">
          Value
        </label>
        <Input
          value={valueInput}
          onChange={(e) => setValueInput(e.target.value)}
          className="text-sm"
          placeholder="Enter value to compare..."
        />
        <p className="text-xs text-muted-foreground mt-1">
          The value to compare the field against
        </p>
      </div>

      <div>
        <label className="text-sm font-medium text-foreground mb-2 block">
          Description (Optional)
        </label>
        <Textarea
          value={descriptionValue}
          onChange={(e) => setDescriptionValue(e.target.value)}
          className="text-sm min-h-[80px]"
          placeholder="Optional description of the condition..."
        />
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
