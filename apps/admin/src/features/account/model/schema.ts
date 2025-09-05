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
    display_name: z.string()
        .min(2, "Display name must be at least 2 characters")
        .max(100, "Display name must not exceed 100 characters"),
    workspaceName: z.string()
        .min(2, "Workspace name must be at least 2 characters")
        .max(100, "Workspace name must not exceed 100 characters"),
    region: z.string().min(1, "Please select a region"),
    domains: z.array(z.string()).min(1, "Please select at least one domain"),
});


// Type for the form values
export type AccountSetupFormValues = z.infer<typeof accountSetupSchema>;
