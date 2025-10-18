

export interface Workspace {
    id: string;
    account_id: string;
    name: string;
    slug: string;
    type: "department" | "business_unit" | "organization";
    description: string;
    parent_id: string;
    display_name_override: string;
    created_at: string;
    updated_at: string;
    deleted_at: string;
}