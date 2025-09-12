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
    Users,
    ArrowLeft
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useRequiredSlug } from '@/src/providers/SlugContext';
import { useAuth } from '@/src/providers/AuthContext';
import { ComplianceIQClient, InviteUserForm, RolesSelector, WorkspaceSelector } from '@synteraiq/compliance-iq';
import type { Workspace } from '@synteraiq/compliance-iq/src/client/types';
import { useFetchDepartments } from '@/src/features/auth/api/useFetchDepartments';
import { toast } from 'sonner';
import { useMutateInviteUser } from '@/src/features/auth/api/useMutateInviteUser';
import { InviteUserFormData } from '@synteraiq/compliance-iq/src/ui/user/InviteUserForm';

interface InviteUserViewProps {
    accountSlug: string;
}


export const InviteUserView = ({ accountSlug }: InviteUserViewProps) => {
    const router = useRouter();
    const { slug } = useRequiredSlug();
    const { SidebarButton } = useIqPanel();
    const { user, getAccessToken } = useAuth();

    const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
    const { updateActiveView } = useIqPanel();


    const roles = useMemo(() => {
        return user?.roles || [];
    }, [user]);


    const [isLoading, setIsLoading] = useState(false);

    const { data: departments } = useFetchDepartments();
    const mutateInviteUser = useMutateInviteUser();


    const handleGoBack = () => {
        updateActiveView('users-list');
    };

    const handleSendInvite = async (formData: InviteUserFormData) => {
        setIsLoading(true);
        const response = await mutateInviteUser.mutateAsync(formData);
        // Simulate API call
        setTimeout(() => {
            toast.success("User invited successfully", {
                description: "Please enter more credentials to add more users."
            });
            setIsLoading(false);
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
                    departments={departments?.data?.items || []}
                    onSubmit={handleSendInvite}
                    isLoading={isLoading}
                    backButton={
                        <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className="text-xs"
                            disabled={isLoading}
                            onClick={handleGoBack}
                        >
                            <ArrowLeft className="h-3 w-3 mr-1" />
                            Cancel
                        </Button>
                    }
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