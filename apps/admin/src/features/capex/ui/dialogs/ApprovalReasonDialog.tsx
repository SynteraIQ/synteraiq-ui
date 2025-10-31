/**
 * Approval Reason Dialog for Workflow Step Actions
 * 
 * This dialog collects a reason and optional note before executing
 * reject, hold, or release actions on workflow steps.
 * 
 * Follows Linear-style dialog design rules:
 * - sm:max-w-[500px] for medium dialogs
 * - Border separators on header/footer
 * - h-9 buttons with text-sm
 */

import { ApprovalAction, ApprovalActions, ApprovalReasons } from '@/src/features/approvals/model/types';
import { ApprovalActionFormData, approvalActionSchema } from '@/src/features/approvals/model/zod-schemas';
import { zodResolver } from '@hookform/resolvers/zod';
import {
    beautifyText,
    Button,
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    Label,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
    Textarea,
    When
} from '@synteraiq/design-system';
import { useEffect } from 'react';
import { useForm, FieldErrors } from 'react-hook-form';

interface ApprovalReasonDialogProps {
    isOpen: boolean;
    onClose: () => void;
    action: ApprovalAction;
    stepId: string;
    proposalName?: string;
    isSubmitting?: boolean;
    onSubmit: (values: { reason?: string; comment?: string }) => void;
}

export const ApprovalReasonDialog = ({
    isOpen,
    onClose,
    action,
    stepId,
    proposalName,
    isSubmitting = false,
    onSubmit,
}: ApprovalReasonDialogProps) => {

    const {
        handleSubmit,
        watch,
        setValue,
        register,
        formState: { errors },
        reset,
    } = useForm<ApprovalActionFormData>({
        resolver: zodResolver(approvalActionSchema),
        defaultValues: {
            id: stepId,
            action: action,
            reason: undefined,
            note: '',
        },
    });

    const watchReason = watch('reason');

    // Get appropriate reasons based on action
    const getReasonOptions = () => {
        if (action === ApprovalActions.RELEASE) {
            return [
                ApprovalReasons.MEETING_REQUESTED, // Will display as "Meeting Happened"
                ApprovalReasons.ASKED_FOR_INFORMATION, // Will display as "Information Provided"
                ApprovalReasons.OTHER,
            ];
        } else {
            // For HOLD and REJECT
            return [
                ApprovalReasons.MEETING_REQUESTED,
                ApprovalReasons.ASKED_FOR_INFORMATION,
                ApprovalReasons.OTHER,
            ];
        }
    };

    // Custom display text for reasons
    const getReasonDisplayText = (reason: string, forAction: ApprovalAction = action) => {
        // For RELEASE action, show past tense (resolution)
        if (forAction === ApprovalActions.RELEASE) {
            if (reason === ApprovalReasons.MEETING_REQUESTED) {
                return 'Meeting Happened';
            }
            if (reason === ApprovalReasons.ASKED_FOR_INFORMATION) {
                return 'Information Provided';
            }
        } else {
            // For HOLD and REJECT, show action to be taken
            if (reason === ApprovalReasons.MEETING_REQUESTED) {
                return 'Request Meeting';
            }
            if (reason === ApprovalReasons.ASKED_FOR_INFORMATION) {
                return 'Ask for Information';
            }
        }
        return beautifyText(reason);
    };

    const onSubmitForm = (values: ApprovalActionFormData) => {
        console.log('[ApprovalReasonDialog] Form submitted with values:', values);
        console.log('[ApprovalReasonDialog] No validation errors - form is valid');

        // Call parent's onSubmit with formatted values
        onSubmit({
            reason: values.reason ? getReasonDisplayText(values.reason) : undefined,
            comment: values.note || undefined,
        });

        // Reset form after submission
        reset();
    };

    const onFormError = (errors: FieldErrors<ApprovalActionFormData>) => {
        console.error('[ApprovalReasonDialog] Form validation errors:', errors);
    };

    // Update the form action when the prop changes
    useEffect(() => {
        setValue('action', action);
    }, [action, setValue]);

    // Log all errors whenever they change
    useEffect(() => {
        if (Object.keys(errors).length > 0) {
            console.error('[ApprovalReasonDialog] Current form errors:', errors);
        }
    }, [errors]);

    // Reset form when dialog closes
    useEffect(() => {
        if (!isOpen) {
            reset();
        }
    }, [isOpen, reset]);

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader className="pb-4 border-b">
                    <DialogTitle className="text-base font-semibold">
                        {beautifyText(action)} Step
                    </DialogTitle>
                    {proposalName && (
                        <p className="text-sm text-muted-foreground mt-1">
                            {proposalName}
                        </p>
                    )}
                </DialogHeader>

                <form onSubmit={handleSubmit(onSubmitForm, onFormError)} className="space-y-4 pt-4">
                    <When condition={action !== ApprovalActions.REJECT}>
                        <div className="space-y-2">
                            <Label htmlFor="reason" className="text-sm">
                                Reason <span className="text-destructive">*</span>
                            </Label>
                            <Select
                                value={watch('reason') || ''}
                                onValueChange={(value: string) =>
                                    setValue('reason', value as ApprovalActionFormData['reason'])
                                }
                            >
                                <SelectTrigger id="reason" className="h-9 text-sm">
                                    <SelectValue placeholder="Select a reason" />
                                </SelectTrigger>
                                <SelectContent>
                                    {getReasonOptions().map((reason) => (
                                        <SelectItem key={reason} value={reason}>
                                            {getReasonDisplayText(reason)}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {errors.reason && (
                                <p className="text-sm text-destructive">{errors.reason.message}</p>
                            )}
                        </div>
                    </When>

                    <div className="space-y-2">
                        <Label htmlFor="note" className="text-sm">
                            Note{' '}
                            {watchReason === ApprovalReasons.OTHER && (
                                <span className="text-destructive">*</span>
                            )}
                        </Label>
                        <Textarea
                            {...register('note')}
                            id="note"
                            placeholder={
                                watchReason === ApprovalReasons.OTHER
                                    ? 'Please provide details (required)'
                                    : 'Add additional notes (optional)'
                            }
                            rows={4}
                            className="text-sm"
                        />
                        {errors.note && (
                            <p className="text-sm text-destructive">{errors.note.message}</p>
                        )}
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
                        <Button type="submit" disabled={isSubmitting} className="h-9 text-sm">
                            {isSubmitting ? 'Submitting...' : 'Submit'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
};

