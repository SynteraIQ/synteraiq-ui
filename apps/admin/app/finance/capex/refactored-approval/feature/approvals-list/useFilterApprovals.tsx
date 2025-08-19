import { useApprovalIQ } from "../../context/ApprovalIQContext";

// Search react custom hooks pattern
export const useFilterApprovals = () => {
    const { approvals, setFilteredApprovals } = useApprovalIQ();


    const filterApprovedApprovals = () => {
        setFilteredApprovals(approvals.filter(approval => approval.status === 'approved'));
    };

    return {
        filterApprovedApprovals
    };
};
