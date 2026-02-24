/**
 * Approval Note Dialog for Workflow Step Approval
 *
 * This dialog collects an optional note before executing
 * the approve action on workflow steps.
 *
 * Follows Linear-style dialog design rules:
 * - sm:max-w-[500px] for medium dialogs
 * - Border separators on header/footer
 * - h-9 buttons with text-sm
 */

import {
    Button,
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    Input,
    Label,
    Textarea,
} from '@synteraiq/design-system';
import { useEffect, useState } from 'react';
import { CheckCircle } from 'lucide-react';

interface ApprovalNoteDialogProps {
    isOpen: boolean;
    onClose: () => void;
    stepId: string;
    proposalName?: string;
    /** Requested amount (e.g. in Lacs) - when provided, shows Approved Budget field for final approver override */
    requestedAmount?: number | null;
    isSubmitting?: boolean;
    onSubmit: (values: { comment?: string; approved_amount?: number }) => void;
}

export const ApprovalNoteDialog = ({
    isOpen,
    onClose,
    stepId,
    proposalName,
    requestedAmount,
    isSubmitting = false,
    onSubmit,
}: ApprovalNoteDialogProps) => {
    const [note, setNote] = useState('');
    const [approvedAmount, setApprovedAmount] = useState<string>(
        requestedAmount != null ? String(requestedAmount) : ''
    );

    // Reset form when dialog closes
    useEffect(() => {
        if (!isOpen) {
            setNote('');
            setApprovedAmount(requestedAmount != null ? String(requestedAmount) : '');
        }
    }, [isOpen, requestedAmount]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const parsed = approvedAmount ? parseFloat(approvedAmount) : undefined;
        onSubmit({
            comment: note.trim() || undefined,
            approved_amount: parsed != null && !Number.isNaN(parsed) ? parsed : undefined,
        });
        setNote('');
        setApprovedAmount('');
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader className="pb-4 border-b">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                            <CheckCircle className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                        </div>
                        <div>
                            <DialogTitle className="text-base font-semibold">
                                Approve Step
                            </DialogTitle>
                            {proposalName && (
                                <p className="text-sm text-muted-foreground mt-0.5">
                                    {proposalName}
                                </p>
                            )}
                        </div>
                    </div>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4 pt-4">
                    {requestedAmount != null && (
                        <div className="space-y-2">
                            <Label htmlFor="approved-amount" className="text-sm">
                                Approved Budget <span className="text-muted-foreground">(optional, final approver only)</span>
                            </Label>
                            <Input
                                id="approved-amount"
                                type="number"
                                step="0.01"
                                min={0}
                                value={approvedAmount}
                                onChange={(e) => setApprovedAmount(e.target.value)}
                                placeholder={`Default: ${requestedAmount}`}
                                className="text-sm"
                            />
                            <p className="text-xs text-muted-foreground">
                                If different from requested ({requestedAmount}), proposal amount will be updated.
                            </p>
                        </div>
                    )}
                    <div className="space-y-2">
                        <Label htmlFor="approval-note" className="text-sm">
                            Note <span className="text-muted-foreground">(optional)</span>
                        </Label>
                        <Textarea
                            id="approval-note"
                            value={note}
                            onChange={(e) => setNote(e.target.value)}
                            placeholder="Add any notes or comments for this approval..."
                            rows={4}
                            className="text-sm"
                        />
                        <p className="text-xs text-muted-foreground">
                            Your note will be recorded in the approval history.
                        </p>
                    </div>

                    <DialogFooter className="pt-4 border-t">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClose}
                            disabled={isSubmitting}
                            className="h-9 text-sm"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={isSubmitting}
                            className="h-9 text-sm bg-emerald-600 hover:bg-emerald-700"
                        >
                            {isSubmitting ? 'Approving...' : 'Approve'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
};
