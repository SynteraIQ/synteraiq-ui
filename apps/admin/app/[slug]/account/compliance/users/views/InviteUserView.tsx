'use client';

import { useEffect, useState } from 'react';
import {
    IQPanelView,
    Header,
    Button,
    Input,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
    Label,
    Card,
    Badge,
    useIqPanel
} from '@synteraiq/design-system';
import {
    UserPlus,
    Mail,
    Shield,
    Send,
    Building2,
    Users
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useRequiredSlug } from '@/src/providers/SlugContext';
import { useAuth } from '@/src/providers/AuthContext';
import { ComplianceIQClient, RolesSelector, WorkspaceSelector } from '@synteraiq/compliance-iq';
import type { Workspace } from '@synteraiq/compliance-iq/src/client/types';

interface InviteUserViewProps {
    userName: string;
    userRole: 'operator' | 'sme' | 'admin';
    accountSlug: string;
}

interface FormData {
    email: string;
    role: string;
    workspaces: string[];
}

export const InviteUserView = ({ userName, userRole, accountSlug }: InviteUserViewProps) => {
    const router = useRouter();
    const { slug } = useRequiredSlug();
    const { SidebarButton } = useIqPanel();
    const { user, getAccessToken } = useAuth();

    const [workspaces, setWorkspaces] = useState<Workspace[]>([]);

    const [formData, setFormData] = useState<FormData>({
        email: '',
        role: '',
        workspaces: []
    });
    const [isLoading, setIsLoading] = useState(false);

    // Mock data - replace with API calls
    const roles = [
        { value: 'admin', label: 'Admin' },
        { value: 'manager', label: 'Manager' },
        { value: 'operator', label: 'Operator' },
        { value: 'viewer', label: 'Viewer' },
        { value: 'contributor', label: 'Contributor' }
    ];



    const handleGoBack = () => {
        router.push(`/${slug}/account/compliance/users`);
    };

    const handleSendInvite = async () => {
        setIsLoading(true);
        // Simulate API call
        setTimeout(() => {
            console.log('Sending invite:', formData);
            setIsLoading(false);
            router.push(`/${slug}/account/compliance/users`);
        }, 1500);
    };

    const isFormValid = formData.email && formData.role && formData.workspaces.length > 0;

    const quickActions = [
        {
            id: 'send-invite',
            label: '📧 Send Invite',
            onClick: handleSendInvite
        },
        {
            id: 'bulk-invite',
            label: '👥 Bulk Invite',
            onClick: () => console.log('Bulk invite')
        }
    ];

    useEffect(() => {
        const fetchWorkspaces = async () => {
            try {
                const client = new ComplianceIQClient({ accessToken: getAccessToken() });
                const response = await client.workspace.getWorkspaces();
                console.log(response);
                setWorkspaces(response.data);
            } catch (error) {
                console.error(error);
            }
        };
        fetchWorkspaces();
    }, []);

    return (
        <IQPanelView
            quickActions={quickActions}
            inputPlaceholder="Ask about user roles, permissions, workspaces..."
        >
            <Header
                backButton
                onBack={handleGoBack}
                title="Invite User"
                description={`Send invitation to join ${accountSlug}`}
                icon={<UserPlus className="h-4 w-4 text-blue-600" />}
                rightElements={
                    <>
                        <Button
                            size="sm"
                            variant="outline"
                            className="text-xs"
                            onClick={handleGoBack}
                        >
                            Cancel
                        </Button>
                        <Button
                            size="sm"
                            variant="default"
                            className="text-xs"
                            onClick={handleSendInvite}
                            disabled={isLoading || !isFormValid}
                        >
                            <Send className="h-3 w-3 mr-1" />
                            {isLoading ? 'Sending...' : 'Send Invite'}
                        </Button>
                        <SidebarButton />
                    </>
                }
            />

            <div className="px-4 py-1 max-w-2xl mx-auto">
                {/* Invite Form */}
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
                        <RolesSelector
                            roles={roles.map((role) => role.value)}
                            value={formData.role}
                            onChange={(value) => setFormData({ ...formData, role: value })}
                        />

                        {/* Workspace Field */}

                        <WorkspaceSelector
                            multiple
                            workspaces={workspaces}

                            value={formData.workspaces}
                            onChange={(value) => setFormData({ ...formData, workspaces: value })}
                        />
                    </div>
                </Card>

                {/* Permissions Info */}
                <Card className="p-4 mt-4 bg-muted/30">
                    <h3 className="text-xs font-semibold mb-2 text-muted-foreground">
                        What happens next?
                    </h3>
                    <ul className="space-y-1 text-xs text-muted-foreground">
                        <li>• An invitation email will be sent to the provided address</li>
                        <li>• The user will have 7 days to accept the invitation</li>
                        <li>• Once accepted, they'll have access to the selected workspace with the assigned role</li>
                    </ul>
                </Card>
            </div>
        </IQPanelView>
    );
};