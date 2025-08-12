import { Card, CardHeader, CardTitle, CardContent, formatCurrency, PriorityBadge, StatusBadge, Loading, JsonDisplay, Collapsible, CollapsibleTrigger, CollapsibleContent, formatDate, CardAction, Button } from "@synteraiq/design-system";
import { Approval } from "../types";
import { GetSingleCapexProposalResponse } from "@/types/capex/get-capex";


const DetailItem = ({
    label,
    value,
}: {
    label: string;
    value?: string | React.ReactNode;
}) => {

    return (
        <div>
            <p className="text-xs text-gray-500 mb-1">{label}</p>
            <p className="text-sm font-medium ">{value || "-"}</p>
        </div>
    );
};
export const ProposalDetails = ({
    approval,
    capexProposal,
    isLoading,
}: {
    approval: Approval;
    capexProposal?: GetSingleCapexProposalResponse;
    isLoading: boolean;
}) => {
    return (
        <Card className="bg-white shadow-sm border border-gray-200 mb-4">
            <CardHeader>
                <CardTitle>
                    Proposal Details
                </CardTitle>
                <CardAction className="flex items-center gap-2">
                        <PriorityBadge priority={approval.priority} compact />
                        <StatusBadge status={approval.status} compact />
                </CardAction>
            </CardHeader>
            <CardContent>
                {isLoading ? (
                    <Loading size="sm" text="Loading proposal details..." />
                ) : (
                    <>
                        <div className="py-4">
                            <div className="space-y-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                <DetailItem label="Proposal Name" value={approval.proposal_name} />
                                <DetailItem label="Amount" value={formatCurrency(approval.amount)} />
                                <DetailItem label="Department" value={approval.department} />
                                <DetailItem label="Justification" value={capexProposal?.justification} />
                                <DetailItem label="Description" value={approval.description} />
                                <DetailItem label="Project" value={approval.project_name} />
                            </div>
                        </div>

                        <Collapsible className="mt-4 border-t pt-4">
                            <CollapsibleTrigger>Show More
                            </CollapsibleTrigger>
                            <CollapsibleContent>
                                <div className="mt-4 space-y-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    <DetailItem label="Category" value={capexProposal?.category?.toUpperCase()} />
                                    <DetailItem label="Requested By" value={approval.requester_name} />
                                    <DetailItem label="Requester Email" value={approval.requester_email} />
                                    <DetailItem label="Request Date" value={formatDate(approval.request_date)} />
                                    <DetailItem label="Due Date" value={formatDate(approval.due_date)} />
                                    <DetailItem label="Project" value={approval.project_name} />
                                    <DetailItem label="Workflow ID" value={approval.workflow_id} />
                                    <DetailItem label="Payback ROI" value={capexProposal?.payback_roi} />
                                </div>
                            </CollapsibleContent>
                        </Collapsible>
                    </>
                )}
            </CardContent>
        </Card>
    );
}