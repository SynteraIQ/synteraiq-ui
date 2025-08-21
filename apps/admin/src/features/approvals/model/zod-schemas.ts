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
  ),
  note: z.string().optional()
}).refine(
  // Note is required when reason is OTHER
  (data) => {
    if (data.reason === ApprovalReasons.OTHER) {
      return data.note && data.note.trim().length > 0;
    }
    return true;
  },
  {
    message: "Note is required when reason is 'Other'",
    path: ['note']
  }
);

export type ApprovalActionFormData = z.infer<typeof approvalActionSchema>;