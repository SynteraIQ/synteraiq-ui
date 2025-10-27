
import * as z from "zod";

export const proposalFormSchema = z.object({
    name: z.string().min(1, "Proposal name is required"),
    proposal_no: z.string().optional(),  // Changed from proposal_number
    amount: z.number().min(0.01, "Budget must be greater than 0").max(10000000, "Budget must be less than 10000000"),
    description: z.string().min(10, "Description must be at least 10 characters long"),
    aop_project_id: z.string().optional(),
    category: z.enum(['budgeted', 'unbudgeted']),
    department_id: z.string().min(1, "Department is required"),  // Required for budget check and workflow routing
    justification: z.string().min(10, "Justification must be at least 10 characters long"),
    payback_roi: z.string().optional(),
    cost_breakdown: z.string().optional(),
    attachments: z.array(z.any()).optional(),
    autofill_context: z.string().optional(),
    files: z.array(z.instanceof(File)).optional(), // Add files field for file uploads
    
    // Cross-utilization fields (new)
    cross_util_type: z.enum(['internal', 'external', 'none']).optional(),
    cross_util_initiator_selections: z.array(z.object({
        project_id: z.string(),
        project_name: z.string().optional(),
        amount: z.number(),
    })).optional(),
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
).refine(
    (data) => {
        // If cross_util_type is 'internal', initiator must select projects
        if (data.cross_util_type === 'internal') {
            return data.cross_util_initiator_selections && data.cross_util_initiator_selections.length > 0;
        }
        return true;
    },
    {
        message: "Please select at least one project for internal cross-utilization",
        path: ["cross_util_initiator_selections"]
    }
)

export type ProposalFormValues = z.infer<typeof proposalFormSchema>;
