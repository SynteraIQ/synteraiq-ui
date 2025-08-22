import { AopUploadHistory } from "./types";

export const mockAopUploadHistory: AopUploadHistory[] = [
    {
        id: "upload-001",
        fileName: "AOP_FY2024_Final.xlsx",
        fiscalYear: "2024",
        uploadDate: "2024-01-25T14:30:00Z",
        uploadedBy: "Sarah Johnson",
        size: "2.4 MB",
        status: "active",
        version: 3,
        versionNote: "Financial Year: 2024 - Final approved version",
        projectCount: 45,
        projectsCreated: 12,
        projectsUpdated: 33,
        projectsSkipped: 0,
        totalRows: 45,
        totalBudget: "$12,500,000",
        departments: ["IT", "Marketing", "Operations", "HR"],
        errors: [],
        processingTime: 3.2,
        uploadedAt: "2024-01-25T14:30:00Z"
    },
    {
        id: "upload-002",
        fileName: "AOP_FY2024_Draft_v2.xlsx",
        fiscalYear: "2024",
        uploadDate: "2024-01-20T10:15:00Z",
        uploadedBy: "John Smith",
        size: "2.1 MB",
        status: "archived",
        version: 2,
        versionNote: "Financial Year: 2024 - Updated budget allocations",
        projectCount: 42,
        projectsCreated: 8,
        projectsUpdated: 34,
        projectsSkipped: 0,
        totalRows: 42,
        totalBudget: "$11,800,000",
        departments: ["IT", "Marketing", "Operations"],
        errors: ["Warning: Project P-123 has budget exceeding department limit"],
        processingTime: 2.8,
        uploadedAt: "2024-01-20T10:15:00Z"
    },
    {
        id: "upload-003",
        fileName: "AOP_FY2024_Initial.xlsx",
        fiscalYear: "2024",
        uploadDate: "2024-01-15T09:00:00Z",
        uploadedBy: "Emily Davis",
        size: "1.8 MB",
        status: "archived",
        version: 1,
        versionNote: "Financial Year: 2024 - Initial upload",
        projectCount: 38,
        projectsCreated: 38,
        projectsUpdated: 0,
        projectsSkipped: 0,
        totalRows: 38,
        totalBudget: "$10,500,000",
        departments: ["IT", "Marketing"],
        errors: [],
        processingTime: 2.5,
        uploadedAt: "2024-01-15T09:00:00Z"
    },
    {
        id: "upload-004",
        fileName: "AOP_FY2025_Planning.xlsx",
        fiscalYear: "2025",
        uploadDate: "2024-01-28T16:45:00Z",
        uploadedBy: "Michael Chen",
        size: "3.2 MB",
        status: "processing",
        version: 1,
        versionNote: "Financial Year: 2025 - Preliminary planning",
        projectCount: 0,
        projectsCreated: 0,
        projectsUpdated: 0,
        projectsSkipped: 0,
        totalRows: 0,
        totalBudget: "$0",
        departments: [],
        errors: [],
        processingTime: 0,
        uploadedAt: "2024-01-28T16:45:00Z"
    },
    {
        id: "upload-005",
        fileName: "AOP_FY2023_Revised.xlsx",
        fiscalYear: "2023",
        uploadDate: "2023-12-15T11:30:00Z",
        uploadedBy: "Robert Wilson",
        size: "2.8 MB",
        status: "active",
        version: 5,
        versionNote: "Financial Year: 2023 - Year-end revision",
        projectCount: 52,
        projectsCreated: 3,
        projectsUpdated: 47,
        projectsSkipped: 2,
        totalRows: 54,
        totalBudget: "$15,200,000",
        departments: ["IT", "Marketing", "Operations", "HR", "Finance"],
        errors: [
            "Warning: 2 projects skipped due to invalid data",
            "Info: Project codes reformatted to match standards"
        ],
        processingTime: 4.1,
        uploadedAt: "2023-12-15T11:30:00Z"
    },
    {
        id: "upload-006",
        fileName: "AOP_FY2023_Q3_Update.xlsx",
        fiscalYear: "2023",
        uploadDate: "2023-10-01T14:00:00Z",
        uploadedBy: "Lisa Anderson",
        size: "2.5 MB",
        status: "archived",
        version: 4,
        versionNote: "Financial Year: 2023 - Q3 budget adjustments",
        projectCount: 48,
        projectsCreated: 2,
        projectsUpdated: 46,
        projectsSkipped: 0,
        totalRows: 48,
        totalBudget: "$14,800,000",
        departments: ["IT", "Marketing", "Operations", "HR"],
        errors: [],
        processingTime: 3.5,
        uploadedAt: "2023-10-01T14:00:00Z"
    },
    {
        id: "upload-007",
        fileName: "AOP_FY2024_Failed.xlsx",
        fiscalYear: "2024",
        uploadDate: "2024-01-12T08:30:00Z",
        uploadedBy: "David Kim",
        size: "1.2 MB",
        status: "failed",
        version: 1,
        versionNote: "Financial Year: 2024 - Validation failed",
        projectCount: 0,
        projectsCreated: 0,
        projectsUpdated: 0,
        projectsSkipped: 25,
        totalRows: 25,
        totalBudget: "$0",
        departments: [],
        errors: [
            "Error: Invalid file format in row 5",
            "Error: Missing required column 'Project Code'",
            "Error: Budget values contain invalid characters",
            "Error: Date format mismatch in multiple rows"
        ],
        processingTime: 1.2,
        uploadedAt: "2024-01-12T08:30:00Z"
    }
];

// Export a function to get mock data with simulated delay
export const getMockAopUploadHistory = async (): Promise<AopUploadHistory[]> => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    return mockAopUploadHistory;
};

// Export a function to get recent uploads (last 5)
export const getRecentMockUploads = async (): Promise<AopUploadHistory[]> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return mockAopUploadHistory.slice(0, 5);
};