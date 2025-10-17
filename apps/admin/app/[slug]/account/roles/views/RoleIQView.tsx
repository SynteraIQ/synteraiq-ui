'use client';
import { exportWithPermissions } from '@/src/features/compliance/hoc/export-with-permissions';
import { useRolesIQ } from '@/src/providers/RolesIQContext';
import { useRequiredSlug } from '@/src/providers/SlugContext';
import { PERMISSIONS, Role } from '@synteraiq/compliance-iq';
import {
    Badge,
    Button,
    Card,
    Column,
    DataTable,
    Header,
    Input,
    IQPanelView,
    useIqPanel,
    Alert,
    AlertDescription,
} from '@synteraiq/design-system';
import { formatDistanceToNow } from 'date-fns';
import {
    Copy,
    Edit2,
    Key,
    PlusIcon,
    Search,
    Shield,
    Trash2,
    Info
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useMemo } from 'react';
import { RoleDetails } from './RoleDetails';
import { RoleInsights } from './RoleInsights';
import { usePermissions } from '@/src/features/compliance/hooks/use-permissions';
import { tokens } from '@/src/ui/styles/tokens';
import { HeaderWithContext } from '@/src/ui/HeaderWithContext/HeaderWithContext';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';

interface RoleIQViewProps {
    userName: string;
    userRole: 'operator' | 'sme' | 'admin';
    accountSlug: string;
}

const RoleIQViewComponent = ({ userName, userRole, accountSlug }: RoleIQViewProps) => {
    const router = useRouter();
    const { slug } = useRequiredSlug();
    const { smartGoBack, breadcrumbs, navigateToBreadcrumb } = useSmartNavigation();

    const { WithPermissions, hasPermissions } = usePermissions()

    // Use roles context
    const {
        roles,
        paginatedRoles,
        selectedRole,
        currentPage,
        totalPages,
        pageSize,
        totalCount,
        searchQuery,
        setSearchQuery,
        handleRoleClick,
        handlePageChange,
        handlePageSizeChange,
        refreshRoles,
        handleEditRole,
        handleDuplicateRole,
        handleDeleteRole,
        handleAddRole,
    } = useRolesIQ();

    const handleGoBack = () => {
        router.push(`/${slug}/account`);
    };

  // No top nav; left nav + breadcrumbs are primary


    // Define table columns
    const columns: Column<Role>[] = [
        {
            key: 'name',
            label: 'Role',
            render: (role) => (
                <div className="space-y-1">
                    <div className="flex items-center gap-2">
                        <div className="p-1 rounded bg-primary/10">
                            <Shield className="h-3 w-3 text-primary" />
                        </div>
                        <div>
                            <p className="font-medium text-sm">{role.name}</p>
                            <p className="text-xs text-muted-foreground">{role.slug}</p>
                        </div>
                    </div>
                    {role.description && (
                        <p className="text-xs text-muted-foreground ml-7">{role.description}</p>
                    )}
                </div>
            )
        },
        {
            key: 'type',
            label: 'Type',
            render: (role) => {
                if (role.is_system_role) {
                    return <Badge variant="outline" className="text-xs">System</Badge>;
                }
                return <Badge variant="secondary" className="text-xs">Custom</Badge>;
            }
        },
        {
            key: 'permissions',
            label: 'Permissions',
            render: (role) => (
                <div className="flex items-center gap-1">
                    <Key className="h-3 w-3 text-muted-foreground" />
                    <span className="text-sm">{role.permissions?.length || 0}</span>
                </div>
            )
        },
        {
            key: 'created_at',
            label: 'Created',
            render: (role) => (
                <span className="text-xs text-muted-foreground">
                    {role.created_at
                        ? formatDistanceToNow(new Date(role.created_at), { addSuffix: true })
                        : '-'}
                </span>
            )
        }
    ];

    // Render actions for each role
    const renderActions = (role: Role) => (
        <div>
            <>
                {hasPermissions(PERMISSIONS.ROLE.CREATE) && (
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                            e.stopPropagation();
                            handleDuplicateRole(role);
                        }}
                        title="Duplicate role"
                        className="h-7 w-7 p-0"
                    >
                        <Copy className="h-3 w-3" />
                    </Button>
                )}
                {hasPermissions(PERMISSIONS.ROLE.UPDATE) && (
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                            e.stopPropagation();
                            handleEditRole(role);
                        }}
                        title="Edit role"
                        className="h-7 w-7 p-0"
                    >
                        <Edit2 className="h-3 w-3" />
                    </Button>
                )}
                {hasPermissions(PERMISSIONS.ROLE.DELETE) && (
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteRole(role);
                        }}
                        title="Delete role"
                        className="h-7 w-7 p-0 text-destructive hover:text-destructive"
                    >
                        <Trash2 className="h-3 w-3" />
                    </Button>
                )}
            </>
        </div>
    );

    const quickActions = useMemo(() => {
        if (!hasPermissions(PERMISSIONS.ROLE.CREATE)) return [];
        return [
            {
                id: 'add-role',
                label: 'Create Role',
                onClick: handleAddRole
            },
        ];
    }, [handleAddRole]);

    // Define sidebar tabs - Insights first as default
    const sidebarTabs = [
        {
            id: 'insights',
            label: 'Insights',
            component: <RoleInsights />
        },
        {
            id: 'details',
            label: 'Details',
            component: <RoleDetails />
        }
    ];

    return (
        <IQPanelView 
            inputPlaceholder="Search roles by name or permission..."
            quickActions={quickActions}
        >
            <HeaderWithContext
                navigationStyle="breadcrumb"
                onBack={smartGoBack}
                breadcrumbs={breadcrumbs}
                onBreadcrumbNavigate={navigateToBreadcrumb}
                showWorkspaceContext={false}
                compact
                rightElements={
                    hasPermissions(PERMISSIONS.ROLE.CREATE) && (
                        <Button
                            onClick={handleAddRole}
                            size="sm"
                            variant="default"
                            className="h-8"
                        >
                            <PlusIcon className="h-3 w-3 mr-1" />
                            Create Role
                        </Button>
                    )
                }
            />

      <div className={`${tokens.layout.pagePadding} py-3 ${tokens.layout.pageGap} ${tokens.layout.container}`}>
                {/* Info Card */}
                <Alert className={`${tokens.alert.info} border`}>
                    <Info className="h-4 w-4" />
                    <AlertDescription className={tokens.text.helperXs}>
                        Define roles and assign permissions. All roles are account-wide and can be assigned to users across business units.
                    </AlertDescription>
                </Alert>

                {/* Roles Table */}
                {false ? (
                    <Card className="p-12 text-center">
                        <div className="text-destructive mb-4">⚠️</div>
                        <p className={tokens.text.helper}>Failed to load roles</p>
                        <Button onClick={() => refreshRoles()} variant="outline" size="sm" className="mt-4">
                            Retry
                        </Button>
                    </Card>
                ) : paginatedRoles.length === 0 ? (
                    <Card className="p-16 text-center">
                        <Shield className="h-16 w-16 text-muted-foreground mx-auto mb-4 opacity-40" />
                        <h3 className={`${tokens.text.h2} mb-2`}>No roles yet</h3>
                        <p className={`${tokens.text.helper} mb-6 max-w-md mx-auto`}>
                            Create your first role to define permissions and access controls
                        </p>
                        {hasPermissions(PERMISSIONS.ROLE.CREATE) && (
                            <Button onClick={handleAddRole} variant="default" size="sm">
                                <PlusIcon className="h-3 w-3 mr-1" />
                                Create Role
                            </Button>
                        )}
                    </Card>
                ) : (
                    <DataTable
                        data={paginatedRoles}
                        columns={columns}
                        selectedItem={selectedRole}
                        onSelectItem={handleRoleClick}
                        currentPage={currentPage}
                        totalPages={totalPages}
                        pageSize={pageSize}
                        totalCount={totalCount}
                        onPageChange={handlePageChange}
                        onPageSizeChange={handlePageSizeChange}
                        emptyMessage="No roles found."
                        getItemId={(role) => role.id}
                        actions={{
                            render: renderActions
                        }}
                    />
                )}

                {/* Access Notice for non-admins */}
                {!hasPermissions(PERMISSIONS.ROLE.CREATE) && (
                    <Card className="p-3 bg-muted/50">
                        <div className="flex items-start gap-2">
                            <Shield className="h-4 w-4 text-muted-foreground mt-0.5" />
                            <div>
                                <p className="text-xs font-medium">Limited Access</p>
                                <p className="text-xs text-muted-foreground mt-1">
                                    You can view roles and permissions but cannot create or modify them.
                                    Contact an admin to request role changes.
                                </p>
                            </div>
                        </div>
                    </Card>
                )}
            </div>
        </IQPanelView>
    );
};

export const RoleIQView = exportWithPermissions(
    RoleIQViewComponent,
    [
        PERMISSIONS.ROLE.READ
    ]

);