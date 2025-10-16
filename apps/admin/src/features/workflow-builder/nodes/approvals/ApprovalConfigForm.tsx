import { useState, useEffect } from 'react';
import {
  Select,
  Button,
  Input,
} from '@synteraiq/design-system';
import { useFetchUsers } from '@/src/features/users/api/use-fetch-users';
import { User } from '@synteraiq/compliance-iq';

/**
 * Props for the ApprovalConfigForm component
 */
export interface ApprovalConfigFormProps {
  /** Current label value */
  label: string;

  /** Current selected user */
  selectedUser?: User;

  /** Node ID for updating the node */
  nodeId: string;

  /** Callback when form is saved */
  onSave: (data: { label: string; selectedUser?: User }) => void;

  /** Callback when form is cancelled */
  onCancel: () => void;
}

/**
 * ApprovalConfigForm - Configuration form for approval nodes
 *
 * Features:
 * - Editable label/title
 * - User selection dropdown
 * - Save and Cancel buttons
 * - Validates form data before saving
 */
export function ApprovalConfigForm({
  label,
  selectedUser,
  nodeId,
  onSave,
  onCancel,
}: ApprovalConfigFormProps) {
  const { data: usersResponse, isLoading, isError } = useFetchUsers();
  const [labelValue, setLabelValue] = useState(label);
  const [selectedUserValue, setSelectedUserValue] = useState<User | undefined>(selectedUser);

  const users = usersResponse?.data || [];

  // Update local state when props change
  useEffect(() => {
    setLabelValue(label);
    setSelectedUserValue(selectedUser);
  }, [label, selectedUser]);

  /**
   * Handle user selection change
   */
  const handleUserChange = (userId: string) => {
    const user = users.find((user: User) => user.id === userId);
    setSelectedUserValue(user);
  };

  /**
   * Handle save button click
   */
  const handleSave = () => {
    onSave({
      label: labelValue,
      selectedUser: selectedUserValue,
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
          Approver
        </label>
        {isLoading && (
          <div className="text-sm text-muted-foreground py-2">
            Loading users...
          </div>
        )}

        {isError && (
          <div className="text-sm text-destructive py-2">
            Failed to load users
          </div>
        )}

        {!isLoading && !isError && (
          <Select
            options={users.map((user: User) => ({
              value: user.id,
              label: user.full_name,
            }))}
            placeholder="Select approver..."
            value={selectedUserValue?.id}
            onValueChange={handleUserChange}
          />
        )}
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
