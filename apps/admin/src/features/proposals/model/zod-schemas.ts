
import * as z from "zod";

export const proposalFormSchema = z.object({
    name: z.string().min(1, "Proposal name is required"),
    proposal_no: z.string().optional(),  // Changed from proposal_number
    budget_requested: z.number().min(0.01, "Budget must be greater than 0"),
    description: z.string().min(1, "Description is required"),
    aop_project_id: z.string().optional(),
    category: z.enum(['budgeted', 'unbudgeted']),
    justification: z.string().min(1, "Justification is required"),
    payback_roi: z.string().optional(),
    cost_breakdown: z.string().optional(),
    attachments: z.array(z.any()).optional(),
    autofill_context: z.string().optional()
}).refine(
    (data) => {
        // If category is 'budgeted', aop_project_id must be provided and not empty
        if (data.category === 'budgeted') {
            return data.aop_project_id && data.aop_project_id.length > 0;
        }
        return true;
    },
    {
        message: "AOP Project is required for budgeted proposals",
        path: ["aop_project_id"] // This will make the error appear on the aop_project_id field
    }
)

export type ProposalFormValues = z.infer<typeof proposalFormSchema>;
