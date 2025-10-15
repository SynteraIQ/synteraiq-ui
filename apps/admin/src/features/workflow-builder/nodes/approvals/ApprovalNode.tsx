import { memo, useCallback, useState } from 'react';
import { useStore, useReactFlow } from '@xyflow/react';
import {
  Select,
  Button,
  Input,
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  cn,
} from '@synteraiq/design-system';
import { Edit, MoreVertical, LogOut, Trash2 } from 'lucide-react';
import { useFetchUsers } from '@/src/features/users/api/use-fetch-users';
import { ApprovalNodeProps } from './approval-node.types';
import { User } from '@synteraiq/compliance-iq';
import { useWorkflowSchemaStore } from '../../model/use-workflow-schema-store';
import { SchemaHandle } from '../../ui/SchemaHandle/SchemaHandle';
import { useNodeDimensions } from '../../hooks/use-node-dimensions';

/**
 * ApprovalNode - A custom React Flow node for selecting an approver
 *
 * Features:
 * - Fetches users from the API
 * - Editable label/title
 * - Displays users in a select dropdown
 * - Has input (target) and output (source) handles for connections (schema-driven)
 * - Stores selected user in node data
 * - Uses schema-driven handles from workflow schema store
 */
export const ApprovalNode = memo(({ data, id }: ApprovalNodeProps) => {
  const { data: usersResponse, isLoading, isError } = useFetchUsers();
  const [isEditing, setIsEditing] = useState(false);
  const [labelValue, setLabelValue] = useState(data.label);
  const [selectedUser, setSelectedUser] = useState<User | undefined>(data.selectedUser);
  const { setNodes } = useReactFlow();
  const handles = useWorkflowSchemaStore(state => state.getHandlesForNode('approval'));
  const dimensionClasses = useNodeDimensions('approval', id);

  const users = usersResponse?.data || [];

  /**
   * Get the parent node to check if this approval node is inside a group
   */
  const parentNode = useStore((state) => {
    const node = state.nodeLookup.get(id);
    return node?.parentId ? state.nodeLookup.get(node.parentId) : undefined;
  });

  /**
   * Handle removing node from parent group
   */
  const handleRemoveFromGroup = useCallback(() => {
    setNodes((nds) =>
      nds.map((n) => {
        if (n.id === id) {
          // Find parent node to convert position from relative to absolute
          const parent = nds.find((p) => p.id === n.parentId);
          if (!parent) return n;

          const absoluteX = (parent.position?.x || 0) + (n.position?.x || 0);
          const absoluteY = (parent.position?.y || 0) + (n.position?.y || 0);

          return {
            ...n,
            position: { x: absoluteX, y: absoluteY },
            parentId: undefined,
            extent: undefined,
          };
        }
        return n;
      })
    );
  }, [id, setNodes]);

  /**
   * Handle deleting the node
   */
  const handleDeleteNode = useCallback(() => {
    setNodes((nds) => nds.filter((n) => n.id !== id));
  }, [id, setNodes]);

  /**
   * Handle user selection change
   */
  const handleUserChange = useCallback((userId: string) => {
    const user = users.find((user: User) => user.id === userId);
    setSelectedUser(user);

    // Update the node data in ReactFlow state
    setNodes((nds) =>
      nds.map((n) =>
        n.id === id
          ? { ...n, data: { ...n.data, selectedUser: user } }
          : n
      )
    );
  }, [users, id, setNodes]);

  /**
   * Handle label edit
   */
  const handleLabelKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      // Update the node data in ReactFlow state
      setNodes((nds) =>
        nds.map((n) =>
          n.id === id
            ? { ...n, data: { ...n.data, label: labelValue } }
            : n
        )
      );
      setIsEditing(false);
    } else if (e.key === 'Escape') {
      setLabelValue(data.label);
      setIsEditing(false);
    }
  }, [labelValue, data.label, id, setNodes]);

  return (
    <div className={cn("bg-card border border-border rounded-md shadow-md", dimensionClasses)}>
      {/* Node content */}
      <div className="p-4 space-y-3 h-full overflow-auto">
        {isEditing ? (
          // Edit mode - Show both inputs
          <>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">
                Label
              </label>
              <Input
                value={labelValue}
                onChange={(e) => setLabelValue(e.target.value)}
                onKeyDown={handleLabelKeyDown}
                className="text-sm h-8"
                placeholder="Enter label..."
              />
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">
                Approver
              </label>
              {isLoading && (
                <div className="text-xs text-muted-foreground py-2">
                  Loading users...
                </div>
              )}

              {isError && (
                <div className="text-xs text-destructive py-2">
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
                  value={selectedUser?.id}
                  onValueChange={handleUserChange}
                  size="sm"
                />
              )}
            </div>

            <div className="flex justify-end pt-1">
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  // Update the node data in ReactFlow state
                  setNodes((nds) =>
                    nds.map((n) =>
                      n.id === id
                        ? { ...n, data: { ...n.data, label: labelValue } }
                        : n
                    )
                  );
                  setIsEditing(false);
                }}
                className="h-7 text-xs"
              >
                Done
              </Button>
            </div>
          </>
        ) : (
          // View mode - Show label and selected user
          <>
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-sm font-semibold text-foreground">
                {labelValue}
              </h3>
              <div className="flex gap-1 flex-shrink-0">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setIsEditing(true)}
                  className="h-6 w-6 p-0"
                >
                  <Edit className="h-3 w-3" />
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-6 w-6 p-0"
                    >
                      <MoreVertical className="h-3 w-3" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {parentNode && (
                      <DropdownMenuItem
                        onClick={handleRemoveFromGroup}
                        className="gap-2"
                      >
                        <LogOut className="h-4 w-4" />
                        Remove from Group
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem
                      onClick={handleDeleteNode}
                      className="text-destructive focus:text-destructive gap-2"
                    >
                      <Trash2 className="h-4 w-4" />
                      Delete Node
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>

            {selectedUser ? (
              <div className="text-xs space-y-0.5">
                <div className="font-medium text-foreground">
                  {selectedUser.full_name}
                </div>
                <div className="text-muted-foreground">
                  {selectedUser.email}
                </div>
              </div>
            ) : (
              <div className="text-xs text-muted-foreground">
                No approver selected
              </div>
            )}
          </>
        )}
      </div>

      {/* Schema-driven handles */}
      {handles.map(handle => (
        <SchemaHandle
          key={handle.id}
          handleSchema={handle}
          sourceNodeId={id}
          className="!bg-primary !border-primary"
        />
      ))}
    </div>
  );
});

ApprovalNode.displayName = 'ApprovalNode';
