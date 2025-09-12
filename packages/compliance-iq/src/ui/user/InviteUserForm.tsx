import { Card, Label, Input, Button, Selector } from "@synteraiq/design-system";
import { Building, Building2, Mail, Send, User } from "lucide-react";
import { RolesSelector } from "../roles/RolesSelector";
import { WorkspaceSelector } from "../workspaces/WorkspaceSelector";
import { useState } from "react";
import type { Workspace } from "../../client/types";

interface FormData {
    email: string;
    role: string;
    workspace_ids: string[];
    department_id: string;
}

interface InviteUserFormProps {
    roles: string[];
    workspaces: Workspace[];
    departments: string[];
    onSubmit: (formData: FormData) => void;
    isLoading: boolean;
}

export const InviteUserForm = ({ roles, workspaces, departments, onSubmit, isLoading }: InviteUserFormProps) => {

    const [formData, setFormData] = useState<FormData>({
        email: '',
        role: '',
        workspace_ids: [],
        department_id: ""
    });

    const isFormValid = formData.email && formData.role && formData.workspace_ids.length > 0 && formData.department_id;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit(formData);
    };

    return (
        <Card className="p-6">
            <h3 className="text-sm font-semibold mb-4">User Invitation Details</h3>
            <div className="space-y-4">
                {/* Email Field */}
                <div>
                    <Label htmlFor="email" className="text-xs flex items-center mb-1.5">
                        <Mail className="h-3 w-3 mr-1" />
                        Email Address *
                    </Label>
                    <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="user@example.com"
                        className="h-9"
                        required
                    />
                </div>

                {/* Role Field */}
                <Selector
                    options={roles.map(role => ({ value: role, label: role }))}
                    value={formData.role}
                    onChange={(value) => setFormData({ ...formData, role: value })}
                    label="Role"
                    placeholder="Select a role"
                    emptyMessage="No roles available"
                    icon={<User className="h-3 w-3 mr-1" />}
                />

                <Selector
                    options={departments.map(department => ({ value: department, label: department }))}
                    value={formData.department_id}
                    onChange={(value) => setFormData({ ...formData, department_id: value })}
                    label="Departments"
                    placeholder="Select a department"
                    emptyMessage="No departments available"
                    icon={<Building className="h-3 w-3 mr-1" />}
                />

                {/* Workspace Field */}

                <WorkspaceSelector
                    multiple
                    workspaces={workspaces}

                    value={formData.workspace_ids}
                    onChange={(value) => setFormData({ ...formData, workspace_ids: value })}
                />

                <Button
                    size="sm"
                    variant="default"
                    className="text-xs"
                    onClick={handleSubmit}
                    disabled={isLoading || !isFormValid}
                >
                    <Send className="h-3 w-3 mr-1" />
                    {isLoading ? 'Sending...' : 'Send Invite'}
                </Button>
            </div>
        </Card>
    )

}