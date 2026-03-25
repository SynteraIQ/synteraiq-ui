'use client';

import { useFetchPlaybooks } from '@/src/features/platform/playbooks/api/useFetchPlaybooks';
import { useMutateCreatePlaybook } from '@/src/features/platform/playbooks/api/useMutateCreatePlaybook';
import { useMutateDeletePlaybook } from '@/src/features/platform/playbooks/api/useMutateDeletePlaybook';
import { useMutateSeedPlaybooks } from '@/src/features/platform/playbooks/api/useMutateSeedPlaybooks';
import { useRequiredSlug } from '@/src/features/platform/common/providers/SlugContext';
import { Playbook, PlaybookManifest } from '@synteraiq/compliance-iq';
import { toast } from 'sonner';
import {
    Badge,
    Button,
    Card,
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    Input,
    IQPanelView,
    LinearTable,
    LinearTableColumn,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
    Textarea as TextArea,
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuSeparator,
    SearchBar,
} from '@synteraiq/design-system';
import { usePermissions } from '@/src/features/platform/compliance/hooks/use-permissions';
import { PERMISSIONS } from '@synteraiq/compliance-iq';
import {
    BookOpen,
    Edit2,
    Plus,
    RefreshCw,
    Trash2,
    MoreVertical,
    Sparkles,
    Package,
    Code
} from 'lucide-react';
import { useFeatureFlags } from '@/src/features/platform/common/config/feature-flags';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';

interface PlaybooksIQViewProps {
    userName: string;
    userRole: 'operator' | 'sme' | 'admin';
    accountSlug: string;
}

// Playbook domains
const PLAYBOOK_DOMAINS = [
    { value: 'finance', label: 'Finance' },
    { value: 'operations', label: 'Operations' },
    { value: 'compliance', label: 'Compliance' },
    { value: 'hr', label: 'Human Resources' },
    { value: 'sales', label: 'Sales' },
    { value: 'marketing', label: 'Marketing' },
] as const;

// Playbook templates for custom creation
const PLAYBOOK_TEMPLATES = [
    {
        id: 'capex-like',
        name: 'CapExIQ Template',
        description: 'Capital expenditure management with approvals',
        manifest: {
            forms: [
                {
                    entity: 'proposal',
                    fields: [
                        { name: 'title', type: 'text', required: true },
                        { name: 'amount', type: 'decimal', required: true },
                        { name: 'justification', type: 'richtext', required: true }
                    ]
                }
            ],
            workflows: [
                {
                    id: 'approval_workflow',
                    name: 'Approval Workflow',
                    trigger: 'proposal.submitted',
                    steps: [
                        {
                            id: 'manager_approval',
                            name: 'Manager Approval',
                            type: 'HumanTask'
                        }
                    ]
                }
            ],
            agents: [
                {
                    id: 'assistant',
                    name: 'AI Assistant',
                    model: 'gpt-4',
                    purpose: 'Help users create and manage proposals'
                }
            ]
        } as PlaybookManifest
    },
    {
        id: 'blank',
        name: 'Blank Template',
        description: 'Start from scratch with minimal configuration',
        manifest: {
            forms: [],
            workflows: [],
            agents: []
        } as PlaybookManifest
    }
];

export const PlaybooksIQViewComponent = ({ userName, userRole, accountSlug }: PlaybooksIQViewProps) => {
    const router = useRouter();
    const { slug } = useRequiredSlug();
    const { hasPermissions } = usePermissions();
    const featureFlags = useFeatureFlags();

    // State
    const [selectedPlaybook, setSelectedPlaybook] = useState<Playbook | null>(null);
    const [playbookToDelete, setPlaybookToDelete] = useState<Playbook | null>(null);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [isSeedDialogOpen, setIsSeedDialogOpen] = useState(false);
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
    const [seedResult, setSeedResult] = useState<any>(null);
    const [searchQuery, setSearchQuery] = useState('');

    // Form state for create dialog
    const [formTemplate, setFormTemplate] = useState('capex-like');
    const [formCode, setFormCode] = useState('');
    const [formName, setFormName] = useState('');
    const [formDomain, setFormDomain] = useState('');
    const [formDescription, setFormDescription] = useState('');

    // Fetch playbooks data
    const { data: playbooksResponse, isLoading, error, refetch } = useFetchPlaybooks();
    const playbooks = playbooksResponse?.items || [];

    const playbooksForManageAssistants = useMemo(
        () =>
            playbooks.filter(
                (pb) => pb.slug !== 'knowledge' || featureFlags.showKnowledgeAssistant
            ),
        [playbooks, featureFlags.showKnowledgeAssistant]
    );

    // Filter playbooks based on search query
    const filteredPlaybooks = playbooksForManageAssistants.filter((playbook) => {
        if (!searchQuery) return true;
        const query = searchQuery.toLowerCase();
        return (
            playbook.name?.toLowerCase().includes(query) ||
            playbook.code?.toLowerCase().includes(query) ||
            playbook.description?.toLowerCase().includes(query) ||
            playbook.domain?.toLowerCase().includes(query)
        );
    });

    // Mutations
    const deleteMutation = useMutateDeletePlaybook();
    const seedMutation = useMutateSeedPlaybooks();
    const createMutation = useMutateCreatePlaybook();

    const handleGoBack = () => {
        router.push(`/${slug}`);
    };

    const handleSeedPlaybooks = () => {
        setSeedResult(null);
        setIsSeedDialogOpen(true);
    };

    const handleConfirmSeed = () => {
        seedMutation.mutate(undefined, {
            onSuccess: (data) => {
                setSeedResult(data);
                refetch();
            }
        });
    };

    const handleAddPlaybook = () => {
        // Reset form
        setFormTemplate('capex-like');
        setFormCode('');
        setFormName('');
        setFormDomain('');
        setFormDescription('');
        setIsCreateDialogOpen(true);
    };

    const handleCreateSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const template = PLAYBOOK_TEMPLATES.find(t => t.id === formTemplate);
        if (!template) return;

        try {
            await createMutation.mutateAsync({
                code: formCode.toLowerCase().replace(/\s+/g, '-'),
                name: formName,
                version: '1.0.0',
                domain: formDomain || undefined,
                description: formDescription || undefined,
                manifest: template.manifest,
                status: 'draft'
            });
            handleCreateDialogClose(false);
            refetch();
        } catch (error) {
            // Error handled by mutation
        }
    };

    const handleDeletePlaybook = (playbook: Playbook) => {
        // Don't allow deleting native assistants
        if (!playbook.is_custom) {
            toast.error('Native assistants cannot be deleted');
            return;
        }

        setPlaybookToDelete(playbook);
        setIsDeleteDialogOpen(true);
    };

    const handleConfirmDelete = () => {
        if (playbookToDelete) {
            deleteMutation.mutate(
                { id: playbookToDelete.id },
                {
                    onSuccess: () => {
                        handleDeleteDialogClose(false);
                        refetch();
                    }
                }
            );
        }
    };

    // ✅ Cleanup handler for Delete dialog
    const handleDeleteDialogClose = (open: boolean) => {
        setIsDeleteDialogOpen(open);
        if (!open) {
            setPlaybookToDelete(null);  // Clear stale state
        }
    };

    // ✅ Cleanup handler for Seed dialog
    const handleSeedDialogClose = (open: boolean) => {
        setIsSeedDialogOpen(open);
        if (!open) {
            setSeedResult(null);  // Clear result state
        }
    };

    // ✅ Cleanup handler for Create dialog
    const handleCreateDialogClose = (open: boolean) => {
        setIsCreateDialogOpen(open);
        if (!open) {
            // Clear all form fields
            setFormTemplate('capex-like');
            setFormCode('');
            setFormName('');
            setFormDomain('');
            setFormDescription('');
        }
    };

    // Define table columns for LinearTable
    const columns: LinearTableColumn<Playbook>[] = [
        {
            key: 'name',
            label: 'Assistant',
            render: (playbook: Playbook) => (
                <div className="flex items-center gap-2.5">
                    <div className="flex-shrink-0 w-5 h-5 rounded flex items-center justify-center bg-muted/50">
                        <BookOpen className="h-3 w-3 text-muted-foreground" />
                    </div>
                    <div className="min-w-0">
                        <div className="flex items-center gap-2">
                            <p className="font-medium text-sm truncate">{playbook.name}</p>
                            {!playbook.is_custom && (
                                <Badge variant="secondary" className="text-[10px] px-1.5 py-0">Native</Badge>
                            )}
                        </div>
                        <p className="text-xs text-muted-foreground/70 truncate">{playbook.code}</p>
                    </div>
                </div>
            )
        },
        {
            key: 'domain',
            label: 'Domain',
            render: (playbook: Playbook) => (
                <div>
                    {playbook.domain ? (
                        <span className="text-sm text-foreground/80 capitalize">{playbook.domain}</span>
                    ) : (
                        <span className="text-xs text-muted-foreground/60 italic">No domain</span>
                    )}
                </div>
            )
        },
        {
            key: 'version',
            label: 'Version',
            render: (playbook: Playbook) => (
                <div className="flex items-center gap-1.5">
                    <Code className="h-3 w-3 text-muted-foreground" />
                    <span className="text-sm text-foreground/80">{playbook.version}</span>
                </div>
            )
        },
        {
            key: 'status',
            label: 'Status',
            render: (playbook: Playbook) => {
                const statusVariant = playbook.status === 'active' ? 'default' :
                                     playbook.status === 'draft' ? 'secondary' : 'outline';
                return (
                    <Badge variant={statusVariant} className="capitalize text-xs">
                        {playbook.status}
                    </Badge>
                );
            }
        }
    ];

    return (
        <IQPanelView
            inputPlaceholder="Ask about assistants, templates, or configurations..."
        >
            <div className="px-6 py-4 space-y-3">
                {/* Content */}
                {error ? (
                    <Card className="p-12 text-center">
                        <div className="flex flex-col items-center gap-3">
                            <div className="p-3 rounded-full bg-destructive/10">
                                <BookOpen className="h-6 w-6 text-destructive" />
                            </div>
                            <div>
                                <p className="font-medium text-sm mb-1">Failed to load assistants</p>
                                <p className="text-xs text-muted-foreground">Please try again or contact support</p>
                            </div>
                            <Button onClick={() => refetch()} variant="outline" size="sm" className="mt-2">
                                <RefreshCw className="h-3.5 w-3.5 mr-1.5" />
                                Retry
                            </Button>
                        </div>
                    </Card>
                ) : (
                    <>
                        {/* Unified Toolbar: Search + Actions */}
                        <div className="flex items-center gap-3 mb-4">
                            {/* Search Bar - takes remaining space */}
                            <SearchBar
                                value={searchQuery}
                                onChange={setSearchQuery}
                                placeholder="Search assistants..."
                            />
                            {/* Action Buttons */}
                            <Button
                                onClick={handleSeedPlaybooks}
                                variant="outline"
                                size="sm"
                                className="h-9 text-sm"
                            >
                                <Sparkles className="h-4 w-4 mr-2" />
                                Seed Native Assistants
                            </Button>
                            {hasPermissions(PERMISSIONS.PLAYBOOK.CREATE) && (
                                <Button
                                    onClick={handleAddPlaybook}
                                    size="sm"
                                    className="h-9 text-sm"
                                >
                                    <Plus className="h-4 w-4 mr-2" />
                                    Create Custom Assistant
                                </Button>
                            )}
                        </div>
                        <LinearTable
                            data={filteredPlaybooks}
                            columns={columns}
                            itemName="assistants"
                            onRowClick={(playbook) => {
                                const href =
                                    playbook.slug === 'knowledge'
                                        ? `/${slug}/knowledge`
                                        : `/${slug}/playbooks/${playbook.slug}`;
                                router.push(href);
                            }}
                            selectedItem={selectedPlaybook}
                            getItemId={(playbook) => playbook.id}
                            renderRowActions={(playbook) => (
                                <div className="flex items-center gap-1">
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="h-6 w-6 p-0 hover:bg-muted"
                                                onClick={(e) => e.stopPropagation()}
                                            >
                                                <MoreVertical className="h-3.5 w-3.5 text-muted-foreground" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end" className="w-44">
                                            {playbook.is_custom && (
                                                <>
                                                    <DropdownMenuItem
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            toast.info('Edit functionality coming soon');
                                                        }}
                                                        className="text-xs cursor-pointer"
                                                    >
                                                        <Edit2 className="h-3 w-3 mr-2" />
                                                        Edit Details
                                                    </DropdownMenuItem>
                                                    <DropdownMenuSeparator />
                                                    <DropdownMenuItem
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleDeletePlaybook(playbook);
                                                        }}
                                                        className="text-xs cursor-pointer text-destructive focus:text-destructive"
                                                    >
                                                        <Trash2 className="h-3 w-3 mr-2" />
                                                        Delete Assistant
                                                    </DropdownMenuItem>
                                                </>
                                            )}
                                            {!playbook.is_custom && (
                                                <DropdownMenuItem
                                                    disabled
                                                    className="text-xs cursor-not-allowed"
                                                >
                                                    <Package className="h-3 w-3 mr-2" />
                                                    Native Assistant
                                                </DropdownMenuItem>
                                            )}
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>
                            )}
                        />
                    </>
                )}
            </div>

            {/* Delete Confirmation Dialog */}
            <Dialog open={isDeleteDialogOpen} onOpenChange={handleDeleteDialogClose}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Delete Assistant</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete "{playbookToDelete?.name}"?
                            This action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => handleDeleteDialogClose(false)}
                            disabled={deleteMutation.isPending}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={handleConfirmDelete}
                            disabled={deleteMutation.isPending}
                        >
                            {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Seed Assistants Dialog */}
            <Dialog open={isSeedDialogOpen} onOpenChange={handleSeedDialogClose}>
                <DialogContent className="sm:max-w-[500px]">
                    <DialogHeader>
                        <div className="flex items-center gap-2">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                                <Sparkles className="h-5 w-5 text-primary" />
                            </div>
                            <DialogTitle>Seed Native Assistants</DialogTitle>
                        </div>
                        <DialogDescription className="pt-3">
                            This will create or update native AI assistant templates for your account.
                            This operation is idempotent and safe to run multiple times.
                        </DialogDescription>
                    </DialogHeader>

                    {!seedResult ? (
                        <div className="py-4">
                            <div className="rounded-lg bg-muted p-4 text-sm space-y-3">
                                <p className="font-medium">Native assistants to be seeded:</p>
                                <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                                    <li>
                                        <strong>CapExIQ</strong> - Capital expenditure management
                                    </li>
                                    <li>
                                        <strong>KnowledgeHub</strong> - AI governed knowledge (KnowledgeIQ)
                                    </li>
                                </ul>
                            </div>
                        </div>
                    ) : (
                        <div className="py-4">
                            <div className="rounded-lg bg-primary/5 border border-primary/20 p-4 text-sm space-y-4">
                                <div className="grid grid-cols-3 gap-3">
                                    <div className="text-center p-3 rounded-lg bg-background">
                                        <div className="text-2xl font-bold text-green-600">
                                            {seedResult.summary?.created_count || 0}
                                        </div>
                                        <div className="text-xs text-muted-foreground">Created</div>
                                    </div>
                                    <div className="text-center p-3 rounded-lg bg-background">
                                        <div className="text-2xl font-bold text-blue-600">
                                            {seedResult.summary?.updated_count || 0}
                                        </div>
                                        <div className="text-xs text-muted-foreground">Updated</div>
                                    </div>
                                    <div className="text-center p-3 rounded-lg bg-background">
                                        <div className="text-2xl font-bold text-gray-600">
                                            {seedResult.summary?.skipped_count || 0}
                                        </div>
                                        <div className="text-xs text-muted-foreground">Skipped</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    <DialogFooter>
                        {!seedResult ? (
                            <>
                                <Button
                                    variant="outline"
                                    onClick={() => handleSeedDialogClose(false)}
                                    disabled={seedMutation.isPending}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    onClick={handleConfirmSeed}
                                    disabled={seedMutation.isPending}
                                >
                                    {seedMutation.isPending ? (
                                        <>
                                            <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                                            Seeding...
                                        </>
                                    ) : (
                                        <>
                                            <Sparkles className="h-4 w-4 mr-2" />
                                            Seed Assistants
                                        </>
                                    )}
                                </Button>
                            </>
                        ) : (
                            <Button onClick={() => handleSeedDialogClose(false)}>
                                Done
                            </Button>
                        )}
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Create Assistant Dialog */}
            <Dialog open={isCreateDialogOpen} onOpenChange={handleCreateDialogClose}>
                <DialogContent className="sm:max-w-[550px]">
                    <DialogHeader>
                        <div className="flex items-center gap-2">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                                <BookOpen className="h-5 w-5 text-primary" />
                            </div>
                            <DialogTitle>Create Custom Assistant</DialogTitle>
                        </div>
                        <DialogDescription className="pt-2">
                            Create a custom AI assistant based on a template. You can customize it later.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleCreateSubmit} className="space-y-4">
                        {/* Template Selector */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Template</label>
                            <Select
                                value={formTemplate}
                                onValueChange={setFormTemplate}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select a template" />
                                </SelectTrigger>
                                <SelectContent>
                                    {PLAYBOOK_TEMPLATES.map((template) => (
                                        <SelectItem key={template.id} value={template.id}>
                                            <div className="flex flex-col">
                                                <span className="font-medium">{template.name}</span>
                                                <span className="text-xs text-muted-foreground">
                                                    {template.description}
                                                </span>
                                            </div>
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Code */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Code *</label>
                            <Input
                                placeholder="e.g., my-custom-assistant"
                                value={formCode}
                                onChange={(e) => setFormCode(e.target.value)}
                                required
                                pattern="[a-z0-9-]+"
                            />
                            <p className="text-xs text-muted-foreground">
                                Unique identifier (lowercase, alphanumeric, hyphens only)
                            </p>
                        </div>

                        {/* Name */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Name *</label>
                            <Input
                                placeholder="e.g., My Custom Assistant"
                                value={formName}
                                onChange={(e) => setFormName(e.target.value)}
                                required
                            />
                        </div>

                        {/* Domain */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Domain</label>
                            <Select
                                value={formDomain}
                                onValueChange={setFormDomain}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select a domain (optional)" />
                                </SelectTrigger>
                                <SelectContent>
                                    {PLAYBOOK_DOMAINS.map((domain) => (
                                        <SelectItem key={domain.value} value={domain.value}>
                                            {domain.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Description */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Description</label>
                            <TextArea
                                placeholder="Brief description of what this playbook does..."
                                value={formDescription}
                                onChange={(e) => setFormDescription(e.target.value)}
                                rows={3}
                            />
                        </div>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => handleCreateDialogClose(false)}
                                disabled={createMutation.isPending}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={createMutation.isPending}>
                                {createMutation.isPending ? (
                                    'Creating...'
                                ) : (
                                    <>
                                        <Plus className="h-4 w-4 mr-2" />
                                        Create Playbook
                                    </>
                                )}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </IQPanelView>
    );
};

// No permission protection on the view itself - READ is public to all authenticated users
// Action permissions (CREATE/UPDATE/DELETE) are checked within the component
export const PlaybooksIQView = PlaybooksIQViewComponent;
