'use client';

import { useEffect, useMemo, useState } from 'react';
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
import { ComplianceIQClient, InviteUserForm, RolesSelector, WorkspaceSelector } from '@synteraiq/compliance-iq';
import type { Workspace } from '@synteraiq/compliance-iq/src/client/types';

interface InviteUserViewProps {
    accountSlug: string;
}

interface FormData {
    email: string;
    role: string;
    workspaces: string[];
}

export const InviteUserView = ({ accountSlug }: InviteUserViewProps) => {
    const router = useRouter();
    const { slug } = useRequiredSlug();
    const { SidebarButton } = useIqPanel();
    const { user, getAccessToken } = useAuth();

    const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
    const [departments, setDepartments] = useState<any[]>([]);

    const roles = useMemo(() => {
        return user?.roles || [];
    }, [user]);


    const [isLoading, setIsLoading] = useState(false);


    const handleGoBack = () => {
        router.push(`/${slug}/account/compliance/users`);
    };

    const handleSendInvite = async (formData: any) => {
        setIsLoading(true);
        // Simulate API call
        setTimeout(() => {
            console.log('Sending invite:', formData);
            setIsLoading(false);
            router.push(`/${slug}/account/compliance/users`);
        }, 1500);
    };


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

            inputPlaceholder="Ask about user roles, permissions, workspaces..."
        >
            <Header
                backButton
                onBack={handleGoBack}
                title="Invite User"
                description={`Send invitation to join ${accountSlug}`}
                icon={<UserPlus className="h-4 w-4 text-blue-600" />}

            />

            <div className="px-4 py-1 max-w-2xl mx-auto">
                {/* Invite Form */}
                <InviteUserForm
                    workspaces={workspaces}
                    roles={roles}
                    departments={departments}
                    onSubmit={handleSendInvite}
                    isLoading={isLoading}
                />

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