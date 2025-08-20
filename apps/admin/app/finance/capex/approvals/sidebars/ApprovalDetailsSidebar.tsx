'use client';

import { toast } from "sonner";
import { useApprovalIQ } from "../ApprovalIQContext";
import ApprovalDetailsPage from "@/app/approvals/[id]/page";

export const ApprovalDetailsSidebar = () => {
    const { selectedApproval } = useApprovalIQ();

    // Handle approval submission

    return (
        <></>
    );
};