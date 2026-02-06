import { z } from 'zod';
import { ApprovalActions, ApprovalReasons } from './types';

// Schema for approval action form
export const approvalActionSchema = z.object({
  id: z.string(),
  action: z.enum(
    Object.values(ApprovalActions) as [typeof ApprovalActions[keyof typeof ApprovalActions], ...typeof ApprovalActions[keyof typeof ApprovalActions][]]
  ),
  reason: z.enum(
    Object.values(ApprovalReasons) as [typeof ApprovalReasons[keyof typeof ApprovalReasons], ...typeof ApprovalReasons[keyof typeof ApprovalReasons][]]
  ).optional(),
  note: z.string().optional()
}).refine(
  // Validate reason is appropriate for the action (Other removed from all options)
  (data) => {
    if(data.action !==  ApprovalActions.REJECT && !data.reason) return false;

    const releaseReasons: string[] = [
      ApprovalReasons.MEETING_REQUESTED,  // For "Meeting Happened"
      ApprovalReasons.ASKED_FOR_INFORMATION,  // For "Information Provided"
      ApprovalReasons.ISSUE_RESOLVED,
      ApprovalReasons.INFORMATION_PROVIDED,
      ApprovalReasons.REQUIREMENTS_MET,
    ];
    const holdRejectReasons: string[] = [
      ApprovalReasons.MEETING_REQUESTED,
      ApprovalReasons.ASKED_FOR_INFORMATION,
    ];

    if (data.action === ApprovalActions.RELEASE) {
      return releaseReasons.includes(data.reason as string);
    } else if (data.action === ApprovalActions.HOLD) {
      return holdRejectReasons.includes(data.reason as string);
    }
    return true;
  },
  {
    message: "Invalid reason for the selected action",
    path: ['reason']
  }
).refine(
  // Note is mandatory when action is REJECT
  (data) => {
    if (data.action === ApprovalActions.REJECT) {
      return data.note != null && String(data.note).trim().length > 0;
    }
    return true;
  },
  {
    message: "Note is required when rejecting",
    path: ['note']
  }
);

export type ApprovalActionFormData = z.infer<typeof approvalActionSchema>;