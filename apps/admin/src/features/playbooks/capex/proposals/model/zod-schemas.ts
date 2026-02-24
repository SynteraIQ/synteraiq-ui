
import * as z from "zod";

export const proposalFormSchema = z.object({
    name: z.string().min(1, "Proposal name is required"),
    proposal_no: z.string().optional(),  // Changed from proposal_number
    amount: z.number().min(0, "Budget must be at least 0").max(10000000, "Budget must be less than 10000000").optional(),
    description: z.string().min(10, "Description must be at least 10 characters"),
    aop_project_id: z.string().optional(),
    category: z.enum(['budgeted', 'unbudgeted']),
    department_id: z.string().optional(),  // User-selected; optional for draft
    justification: z.string().min(10, "Justification must be at least 10 characters"),
    payback_roi: z.string().optional(),
    cost_breakdown: z.string().optional(),
    attachments: z.array(z.any()).optional(),
    autofill_context: z.string().optional(),
    files: z.array(z.instanceof(File)).optional(), // Add files field for file uploads

    // New fields
    pm_name: z.string().optional(),
    proposed_start_date: z.string().min(1, "Proposed start date is required"),
    proposed_end_date: z.string().min(1, "Proposed end date is required"),
    total_budget: z.union([
        z.number().min(1, "Total budget must be at least 1"),
        z.literal(0),
        z.null(),
        z.undefined()
    ]).optional(),

    // Cross-utilization fields (new)
    cross_util_type: z.enum(['internal', 'external', 'none']).optional(),
    cross_util_initiator_selections: z.array(z.object({
        project_id: z.string(),
        project_name: z.string(),
        amount: z.number(),
    })).optional(),
}).refine(
    (data) => {
        // Both budgeted and unbudgeted require aop_project_id (unbudgeted = link to unbudgeted project)
        if (data.category === 'budgeted' || data.category === 'unbudgeted') {
            return data.aop_project_id && data.aop_project_id.length > 0;
        }
        return true;
    },
    {
        message: "AOP Project is required. For unbudgeted, create an unbudgeted project first and select it here.",
        path: ["aop_project_id"]
    }
).refine(
    (data) => {
        // Ensure end date is after start date
        if (data.proposed_start_date && data.proposed_end_date) {
            const startDate = new Date(data.proposed_start_date);
            const endDate = new Date(data.proposed_end_date);
            return endDate >= startDate;
        }
        return true;
    },
    {
        message: "End date must be after or equal to start date",
        path: ["proposed_end_date"]
    }
).refine(
    (data) => data.amount != null && data.amount !== undefined && !Number.isNaN(data.amount),
    { message: "Budget Requested is required", path: ["amount"] }
)
// Note: Internal cross-util project selection validation is handled at submit time,
// not during form updates. This allows users to save drafts with incomplete selections.

export type ProposalFormValues = z.infer<typeof proposalFormSchema>;
