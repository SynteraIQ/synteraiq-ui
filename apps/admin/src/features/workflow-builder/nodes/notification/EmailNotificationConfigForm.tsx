import { useState, useEffect } from 'react';
import {
  Input,
  Button,
  Textarea,
} from '@synteraiq/design-system';

/**
 * Props for the EmailNotificationConfigForm component
 */
export interface EmailNotificationConfigFormProps {
  /** Current label value */
  label: string;

  /** Current recipient */
  recipient: string;

  /** Current message */
  message: string;

  /** Node ID for updating the node */
  nodeId: string;

  /** Callback when form is saved */
  onSave: (data: { label: string; recipient: string; message: string }) => void;

  /** Callback when form is cancelled */
  onCancel: () => void;
}

/**
 * EmailNotificationConfigForm - Configuration form for email notification nodes
 *
 * Features:
 * - Editable label/title
 * - Recipient email input
 * - Message/subject input
 * - Save and Cancel buttons
 */
export function EmailNotificationConfigForm({
  label,
  recipient,
  message,
  nodeId,
  onSave,
  onCancel,
}: EmailNotificationConfigFormProps) {
  const [labelValue, setLabelValue] = useState(label);
  const [recipientValue, setRecipientValue] = useState(recipient);
  const [messageValue, setMessageValue] = useState(message);

  // Update local state when props change
  useEffect(() => {
    setLabelValue(label);
    setRecipientValue(recipient);
    setMessageValue(message);
  }, [label, recipient, message]);

  /**
   * Handle save button click
   */
  const handleSave = () => {
    onSave({
      label: labelValue,
      recipient: recipientValue,
      message: messageValue,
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
          Recipient Email
        </label>
        <Input
          type="email"
          value={recipientValue}
          onChange={(e) => setRecipientValue(e.target.value)}
          className="text-sm"
          placeholder="Enter recipient email..."
        />
      </div>

      <div>
        <label className="text-sm font-medium text-foreground mb-2 block">
          Message/Subject
        </label>
        <Textarea
          value={messageValue}
          onChange={(e) => setMessageValue(e.target.value)}
          className="text-sm min-h-[100px]"
          placeholder="Enter message or subject..."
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
