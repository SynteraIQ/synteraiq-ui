import { Button } from '@synteraiq/design-system';
import { AlertTriangle, X } from 'lucide-react';
import type { Workspace } from '@synteraiq/compliance-iq';
import { useWorkspaceTerminology } from '@/src/features/platform/workspace/hooks/useWorkspaceTerminology';

interface DeleteWorkspaceDialogProps {
    workspace: Workspace | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onConfirm: () => void;
    isDeleting?: boolean;
    validationError?: string | null;
}

export function DeleteWorkspaceDialog({
    workspace,
    open,
    onOpenChange,
    onConfirm,
    isDeleting = false,
    validationError = null
}: DeleteWorkspaceDialogProps) {
    const { workspaceSingular, workspaceSingularLower } = useWorkspaceTerminology();
    
    if (!workspace || !open) return null;

    return (
        <>
            {/* Backdrop */}
            <div
                className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50"
                onClick={() => !isDeleting && onOpenChange(false)}
            />

            {/* Dialog */}
            <div className="fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border bg-background p-6 shadow-lg duration-200 sm:rounded-lg">
                {/* Close button */}
                <button
                    className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none"
                    onClick={() => !isDeleting && onOpenChange(false)}
                    disabled={isDeleting}
                >
                    <X className="h-4 w-4" />
                    <span className="sr-only">Close</span>
                </button>

                {/* Header */}
                <div className="flex flex-col space-y-2">
                    <h2 className="text-lg font-semibold flex items-center gap-2">
                        <AlertTriangle className="h-5 w-5 text-destructive" />
                        Delete {workspaceSingular}
                    </h2>
                    <div className="text-sm text-muted-foreground space-y-2">
                        <p>
                            Are you sure you want to delete the {workspaceSingularLower} <strong className="text-foreground">"{workspace.name}"</strong>?
                        </p>
                        {validationError && (
                            <p className="text-amber-600 dark:text-amber-500 font-medium">
                                ⚠️ {validationError}
                            </p>
                        )}
                        <p className="text-destructive font-medium">
                            This action cannot be undone. All data associated with this {workspaceSingularLower} will be permanently deleted.
                        </p>
                        {workspace.member_count > 0 && (
                            <p className="text-amber-600 dark:text-amber-500">
                                ⚠️ This {workspaceSingularLower} has {workspace.member_count} member{workspace.member_count !== 1 ? 's' : ''} who will lose access.
                            </p>
                        )}
                    </div>
                </div>

                {/* Footer */}
                <div className="flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2">
                    <Button
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                        disabled={isDeleting}
                    >
                        Cancel
                    </Button>
                    <Button
                        variant="destructive"
                        onClick={onConfirm}
                        disabled={isDeleting}
                    >
                        {isDeleting ? (
                            <span className="flex items-center">
                                <div className="h-3 w-3 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                                Deleting...
                            </span>
                        ) : (
                            `Delete ${workspaceSingular}`
                        )}
                    </Button>
                </div>
            </div>
        </>
    );
}
