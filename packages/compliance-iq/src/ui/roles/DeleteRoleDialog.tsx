import {
    Button,
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@synteraiq/design-system";
import { AlertTriangle } from "lucide-react";

interface DeleteRoleDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onDelete: () => void;
    roleName: string;
    isDeleting?: boolean;
}

export const DeleteRoleDialog = ({
    isOpen,
    onClose,
    onDelete,
    roleName,
    isDeleting = false
}: DeleteRoleDialogProps) => {
    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <AlertTriangle className="h-5 w-5 text-destructive" />
                        Delete Role
                    </DialogTitle>
                    <DialogDescription className="pt-3">
                        Are you sure you want to delete the role <strong>"{roleName}"</strong>?
                        This action cannot be undone and will remove all permissions associated with this role.
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter className="gap-2">
                    <Button
                        variant="outline"
                        onClick={onClose}
                        disabled={isDeleting}
                        size="sm"
                    >
                        Cancel
                    </Button>
                    <Button
                        variant="destructive"
                        onClick={onDelete}
                        disabled={isDeleting}
                        size="sm"
                    >
                        {isDeleting ? (
                            <>
                                <div className="h-3 w-3 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                                Deleting...
                            </>
                        ) : (
                            "Delete Role"
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};