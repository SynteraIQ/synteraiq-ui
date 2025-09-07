import { z } from "zod";

// Zod validation schema for account setup
export const accountSetupSchema = z.object({
    company_name: z.string()
        .min(2, "Company name must be at least 2 characters")
        .max(100, "Company name must not exceed 100 characters"),
    slug: z.string()
        .min(2, "URL slug must be at least 2 characters")
        .max(100, "URL slug must not exceed 100 characters")
        .regex(/^[a-z0-9-]+$/, "URL slug can only contain lowercase letters, numbers, and hyphens"),
    is_admin: z.boolean(),
    admin_invite_email: z.union([z.string().email(), z.literal("")]).optional(),
    
    // Optional fields that might be pre-filled but not displayed
    account_type: z.string().optional(),
    admin_first_name: z.string().optional(),
    admin_last_name: z.string().optional(),
    admin_email: z.union([z.string().email(), z.literal("")]).optional(),
    admin_password: z.string().optional(),
    industry: z.string().optional(),
    business_size: z.string().optional(),
});


// Type for the form values
export type AccountSetupFormValues = z.infer<typeof accountSetupSchema>;
