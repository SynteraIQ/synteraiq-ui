'use client';

import { IQPanel, IQPanelView, useIqPanel } from '@synteraiq/design-system';
import { ApprovalIQProvider, useApprovalIQ } from './context/ApprovalIQContext';
import { useFilterApprovals } from './feature/approvals-list/useFilterApprovals';
import { ApprovalsList } from '@/app/approvals/ApprovalsList';
import { Approval } from '@/app/approvals/types';

const InnerApprovalIQComponent = () => {

    const { approvals, selectedApproval, setSelectedApproval } = useApprovalIQ();

    console.log(approvals, 'approvals');
    const { filterApprovedApprovals } = useFilterApprovals();

    // using the panel context to trigger the active sidebar tab change
    const { setActiveSidebarTabById } = useIqPanel();

    const handleSelectApproval = (approval: Approval) => {
        console.log(approval, 'updating');
        setSelectedApproval(approval);
        setActiveSidebarTabById("details");
    };

    const mainComponent = () => {
        return (
            <ApprovalsList approvals={approvals} onSelectApproval={handleSelectApproval} />
        )
    }

    const ApprovalsDetailsSidebar = () => {
        // displays the selected approval
        return (
            <div>
                <p>Approval Details</p>
                <p>{selectedApproval?.project_name}</p>
                <p>{selectedApproval?.department}</p>
                <p>{selectedApproval?.amount}</p>
                <p>{selectedApproval?.requester_name}</p>
                <p>{selectedApproval?.requester_email}</p>
                <p>{selectedApproval?.request_date}</p>
                <p>{selectedApproval?.due_date}</p>
                <p>{selectedApproval?.priority}</p>
                <p>{selectedApproval?.status}</p>
                <p>{selectedApproval?.description}</p>
                <p>{selectedApproval?.attachments}</p>
                <p>{selectedApproval?.comments}</p>
                <p>{selectedApproval?.approval_level}</p>
                <p>{selectedApproval?.current_step}</p>
                <p>{selectedApproval?.total_steps}</p>
                <p>{selectedApproval?.approvers}</p>
                <p>{selectedApproval?.created_at}</p>
                <p>{selectedApproval?.updated_at}</p>
            </div>
        )

    }

    const views: IQPanelView[] = [
        {
            id: 'list-approvals',
            inputPlaceholder: 'Ask about approvals, or get insights...',
            mainComponent: mainComponent(),
            sidebarTabs: [
                { id: 'insights', label: 'Insights', component: <></> },
                { id: 'details', label: 'Details', component: <ApprovalsDetailsSidebar /> },
            ],
            quickActions: [
                {
                    id: 'approved-approvals',
                    label: '📋 Show approved approvals',
                    userPrompt: 'Show all approved approval proposals',
                    onClick: () => {
                        filterApprovedApprovals()
                    }
                },
            ]
        }
    ];

    return (
        <IQPanel views={views} />
    );
};

export const ApprovalIQComponent = () => {
    return (
        <ApprovalIQProvider>
            <InnerApprovalIQComponent />
        </ApprovalIQProvider>
    );
};
