import { z } from "zod";

// Zod validation schema for account setup
export const accountSetupSchema = z.object({
    account_type: z.string().min(1, "Please select an account type"),
    admin_first_name: z.string()
        .min(2, "First name must be at least 2 characters")
        .max(50, "First name must not exceed 50 characters")
        .regex(/^[a-zA-Z\s]+$/, "First name can only contain letters and spaces"),
    admin_last_name: z.string()
        .min(2, "Last name must be at least 2 characters")
        .max(50, "Last name must not exceed 50 characters")
        .regex(/^[a-zA-Z\s]+$/, "Last name can only contain letters and spaces"),
    admin_email: z.string()
        .email("Please enter a valid email address"),
    admin_password: z.string()
        .min(8, "Password must be at least 8 characters")
        .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, "Password must contain uppercase, lowercase, and number"),
    company_name: z.string()
        .min(2, "Company name must be at least 2 characters")
        .max(100, "Company name must not exceed 100 characters"),
    slug: z.string()
        .min(2, "URL slug must be at least 2 characters")
        .max(100, "URL slug must not exceed 100 characters")
        .regex(/^[a-z0-9-]+$/, "URL slug can only contain lowercase letters, numbers, and hyphens"),
    
    // Business setup fields
    industry: z.string().optional(),
    business_size: z.string().optional(),
    is_admin: z.boolean(),
    admin_invite_email: z.string().email().optional(),
});


// Type for the form values
export type AccountSetupFormValues = z.infer<typeof accountSetupSchema>;
