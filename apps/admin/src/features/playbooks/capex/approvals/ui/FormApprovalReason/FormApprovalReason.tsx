import { useApprovalAction } from '@/src/features/playbooks/capex/approvals/api/useApprovalsApi';
import { ApprovalAction, ApprovalActions, ApprovalReasons } from '@/src/features/playbooks/capex/approvals/model/types';
import { ApprovalActionFormData, approvalActionSchema } from '@/src/features/playbooks/capex/approvals/model/zod-schemas';
import { zodResolver } from '@hookform/resolvers/zod';
import {
    beautifyText,
    Button,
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
import { useForm } from 'react-hook-form';

interface FormApprovalReasonProps {
    action: ApprovalAction;
    approvalId: string;
    workflow_run_id?: string;  // 🆕 For Temporal signal
    step_id?: string;           // 🆕 For Temporal signal
    isLoading?: boolean;
    onSuccess?: () => void;
    onError?: (error: Error) => void;
}

export const FormApprovalReason = ({ action, approvalId, workflow_run_id, step_id, onSuccess, onError }: FormApprovalReasonProps) => {

    const { mutateAsync: executeApprovalAction, isPending: isLoading } = useApprovalAction();

    const {
        handleSubmit,
        watch,
        setValue,
        register,
        formState: { errors },
        reset
    } = useForm<ApprovalActionFormData>({
        resolver: zodResolver(approvalActionSchema),
        defaultValues: {
            id: approvalId,
            action: action,
            reason: undefined,
            note: ''
        }
    });

    useEffect(() => {
        console.log(errors);
    }, [errors]);

    const watchReason = watch('reason');

    // Get appropriate reasons based on action
    const getReasonOptions = () => {
        if (action === ApprovalActions.RELEASE) {
            return [
                ApprovalReasons.MEETING_REQUESTED,  // Will display as "Meeting Happened"
                ApprovalReasons.ASKED_FOR_INFORMATION,  // Will display as "Information Provided"
                ApprovalReasons.OTHER
            ];
        } else {
            // For HOLD and REJECT
            return [
                ApprovalReasons.MEETING_REQUESTED,
                ApprovalReasons.ASKED_FOR_INFORMATION,
                ApprovalReasons.OTHER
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

    const onSubmitForm = async (values: ApprovalActionFormData) => {
        try {
            await executeApprovalAction({
                approvalId: values.id,
                workflow_run_id: workflow_run_id,  // 🆕 Pass workflow info for signal
                step_id: step_id,                  // 🆕 Pass step info for signal
                action: values.action as 'approve' | 'reject' | 'hold' | 'release',
                reason: values.reason ? getReasonDisplayText(values.reason) : '',
                comment: values.note || ''
            });
            reset();
            onSuccess?.();
        } catch (error) {
            onError?.(error as Error);
        }
    };

    // update the form action when the prop change so that zod schema refine can work properly
    useEffect(() => {
        setValue('action', action);
    }, [action]);

    return (
        <form onSubmit={handleSubmit(onSubmitForm)} className="space-y-4">
            <div className="space-y-4">
                <div className="text-sm text-muted-foreground">
                    Action: <span className="font-medium text-foreground">{beautifyText(action)}</span>
                </div>

                <When condition={action !== ApprovalActions.REJECT}>
                    <div className="space-y-2">
                        <Label htmlFor="reason">
                            Reason <span className="text-destructive">*</span>
                        </Label>
                        <Select
                            value={watch('reason') || ''}
                            onValueChange={(value: string) => setValue('reason', value as ApprovalActionFormData['reason'])}
                        >
                            <SelectTrigger id="reason">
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
                    <Label htmlFor="note">
                        Note {watchReason === ApprovalReasons.OTHER && <span className="text-destructive">*</span>}
                    </Label>
                    <Textarea
                        {...register('note')}
                        id="note"
                        placeholder={
                            watchReason === ApprovalReasons.OTHER
                                ? "Please provide details (required)"
                                : "Add additional notes (optional)"
                        }
                        rows={4}
                    />
                    {errors.note && (
                        <p className="text-sm text-destructive">{errors.note.message}</p>
                    )}
                </div>
            </div>

            <div className="flex gap-2 justify-end">
                <Button type="submit" disabled={isLoading}>
                    {isLoading ? 'Submitting...' : 'Submit'}
                </Button>
            </div>
        </form>
    );
}