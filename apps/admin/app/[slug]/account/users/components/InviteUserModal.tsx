'use client';

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@synteraiq/design-system/shadcn/dialog';
import { Button } from '@synteraiq/design-system';
import { Input } from '@synteraiq/design-system/shadcn/input';
import { Label } from '@synteraiq/design-system/shadcn/label';
import { Checkbox } from '@synteraiq/design-system/shadcn/checkbox';
import { Badge } from '@synteraiq/design-system';
import { Alert, AlertDescription } from '@synteraiq/design-system/shadcn/alert';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@synteraiq/design-system/shadcn/select';
import { Info, Mail, Users, Shield, Sparkles } from 'lucide-react';

interface Role {
  id: string;
  slug: string;
  name: string;
  description: string;
  category: 'workspace' | 'product' | 'account';
  recommended?: boolean;
}

interface Workspace {
  id: string;
  slug: string;
  name: string;
  modules: string[];
}

interface InviteUserModalProps {
  open: boolean;
  onClose: () => void;
  onInvite: (data: InviteUserData) => Promise<void>;
  availableRoles: Role[];
  workspaces: Workspace[];
  preselectedWorkspace?: string; // If inviting from specific workspace
}

interface InviteUserData {
  email: string;
  firstName: string;
  lastName: string;
  workspaceId: string;
  roleIds: string[];
}

export default function InviteUserModal({
  open,
  onClose,
  onInvite,
  availableRoles,
  workspaces,
  preselectedWorkspace,
}: InviteUserModalProps) {
  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [selectedWorkspace, setSelectedWorkspace] = useState<string>(
    preselectedWorkspace || ''
  );
  const [selectedRoleIds, setSelectedRoleIds] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Auto-select workspace member role
  useEffect(() => {
    const workspaceMemberRole = availableRoles.find(
      (r) => r.slug === 'workspace-member'
    );
    if (workspaceMemberRole && !selectedRoleIds.includes(workspaceMemberRole.id)) {
      setSelectedRoleIds([workspaceMemberRole.id]);
    }
  }, [availableRoles]);

  // Get recommended roles based on selected workspace
  const recommendedRoles = selectedWorkspace
    ? (() => {
        const workspace = workspaces.find((w) => w.id === selectedWorkspace);
        if (!workspace) return [];

        // Recommend roles based on enabled modules
        return availableRoles.filter((role) => {
          if (role.category === 'workspace') return false; // Already selected
          if (role.category === 'account') return false; // Too powerful for invite

          // Recommend viewer roles for enabled modules
          return workspace.modules.some((module) =>
            role.slug.includes(module.toLowerCase().replace('iq', ''))
          );
        });
      })()
    : [];

  const handleToggleRole = (roleId: string) => {
    setSelectedRoleIds((prev) =>
      prev.includes(roleId)
        ? prev.filter((id) => id !== roleId)
        : [...prev, roleId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !selectedWorkspace || selectedRoleIds.length === 0) return;

    setIsSubmitting(true);
    try {
      await onInvite({
        email,
        firstName,
        lastName,
        workspaceId: selectedWorkspace,
        roleIds: selectedRoleIds,
      });
      // Reset form
      setEmail('');
      setFirstName('');
      setLastName('');
      setSelectedRoleIds([]);
      onClose();
    } catch (error) {
      console.error('Failed to invite user:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedWorkspaceData = workspaces.find(
    (w) => w.id === selectedWorkspace
  );

  const categorizedRoles = {
    workspace: availableRoles.filter((r) => r.category === 'workspace'),
    product: availableRoles.filter((r) => r.category === 'product'),
    account: availableRoles.filter((r) => r.category === 'account'),
  };

  return (
    <Dialog open={open} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[600px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Invite User to Workspace</DialogTitle>
            <DialogDescription>
              Send an invitation email and assign roles for the new user.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* Email */}
            <div className="space-y-2">
              <Label htmlFor="email">
                Email Address <span className="text-red-500">*</span>
              </Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="email"
                  type="email"
                  placeholder="user@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10"
                  required
                />
              </div>
            </div>

            {/* Name fields */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">First Name</Label>
                <Input
                  id="firstName"
                  placeholder="John"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Last Name</Label>
                <Input
                  id="lastName"
                  placeholder="Doe"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                />
              </div>
            </div>

            {/* Workspace Selection */}
            <div className="space-y-2">
              <Label htmlFor="workspace">
                Workspace <span className="text-red-500">*</span>
              </Label>
              <Select
                value={selectedWorkspace}
                onValueChange={setSelectedWorkspace}
                disabled={!!preselectedWorkspace}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select workspace" />
                </SelectTrigger>
                <SelectContent>
                  {workspaces.map((workspace) => (
                    <SelectItem key={workspace.id} value={workspace.id}>
                      <div className="flex items-center gap-2">
                        <span>{workspace.name}</span>
                        {workspace.modules.length > 0 && (
                          <Badge variant="outline" className="text-xs">
                            {workspace.modules.length} module
                            {workspace.modules.length > 1 ? 's' : ''}
                          </Badge>
                        )}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Role Selection */}
            {selectedWorkspace && (
              <div className="space-y-3">
                <Label>
                  Roles <span className="text-red-500">*</span>
                </Label>

                {/* Info about role scoping */}
                <Alert>
                  <Info className="h-4 w-4" />
                  <AlertDescription className="text-xs">
                    Roles will be assigned for{' '}
                    <strong>{selectedWorkspaceData?.name}</strong> workspace
                    only.
                  </AlertDescription>
                </Alert>

                {/* Workspace Roles */}
                <div className="space-y-2">
                  <p className="text-sm font-medium text-gray-700">
                    Workspace Access
                  </p>
                  {categorizedRoles.workspace.map((role) => (
                    <div
                      key={role.id}
                      className="flex items-start space-x-3 rounded-lg border border-gray-200 p-3 hover:bg-gray-50"
                    >
                      <Checkbox
                        id={role.id}
                        checked={selectedRoleIds.includes(role.id)}
                        onCheckedChange={() => handleToggleRole(role.id)}
                        disabled={role.slug === 'workspace-member'} // Always required
                      />
                      <div className="flex-1">
                        <label
                          htmlFor={role.id}
                          className="flex cursor-pointer items-center gap-2 text-sm font-medium"
                        >
                          {role.name}
                          {role.slug === 'workspace-member' && (
                            <Badge variant="secondary" className="text-xs">
                              Required
                            </Badge>
                          )}
                        </label>
                        <p className="text-xs text-gray-600">
                          {role.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Product Roles (if workspace has modules) */}
                {selectedWorkspaceData &&
                  selectedWorkspaceData.modules.length > 0 && (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-gray-700">
                          Module Access
                        </p>
                        {recommendedRoles.length > 0 && (
                          <Badge
                            variant="outline"
                            className="gap-1 text-xs text-purple-600"
                          >
                            <Sparkles className="h-3 w-3" />
                            Recommended
                          </Badge>
                        )}
                      </div>
                      {categorizedRoles.product
                        .filter((role) =>
                          selectedWorkspaceData.modules.some((module) =>
                            role.slug.includes(
                              module.toLowerCase().replace('iq', '')
                            )
                          )
                        )
                        .map((role) => {
                          const isRecommended = recommendedRoles.some(
                            (r) => r.id === role.id
                          );
                          return (
                            <div
                              key={role.id}
                              className={`flex items-start space-x-3 rounded-lg border p-3 hover:bg-gray-50 ${
                                isRecommended
                                  ? 'border-purple-200 bg-purple-50/50'
                                  : 'border-gray-200'
                              }`}
                            >
                              <Checkbox
                                id={role.id}
                                checked={selectedRoleIds.includes(role.id)}
                                onCheckedChange={() => handleToggleRole(role.id)}
                              />
                              <div className="flex-1">
                                <label
                                  htmlFor={role.id}
                                  className="flex cursor-pointer items-center gap-2 text-sm font-medium"
                                >
                                  {role.name}
                                  {isRecommended && (
                                    <Sparkles className="h-3 w-3 text-purple-600" />
                                  )}
                                </label>
                                <p className="text-xs text-gray-600">
                                  {role.description}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  )}

                {/* Selected roles summary */}
                {selectedRoleIds.length > 0 && (
                  <div className="rounded-lg bg-blue-50 p-3">
                    <p className="mb-2 text-xs font-medium text-blue-900">
                      User will be assigned:
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {selectedRoleIds.map((roleId) => {
                        const role = availableRoles.find((r) => r.id === roleId);
                        return (
                          <Badge key={roleId} variant="secondary">
                            {role?.name}
                          </Badge>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={
                !email || !selectedWorkspace || selectedRoleIds.length === 0 || isSubmitting
              }
            >
              {isSubmitting ? 'Sending Invitation...' : 'Send Invitation'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

