import { Card, CardHeader, CardTitle, CardContent, formatCurrency, PriorityBadge, StatusBadge, Loading, JsonDisplay, Collapsible, CollapsibleTrigger, CollapsibleContent, formatDate } from "@synteraiq/design-system";
import { Approval } from "../types";
import { GetSingleCapexProposalResponse } from "@/types/capex/get-capex";


const DetailItem = ({
    label,
    value,
}: {
    label: string;
    value?: string | React.ReactNode;
}) => {
    if (!value) return null;

    return (
        <div>
            <p className="text-xs text-gray-500 mb-1">{label}</p>
            <p className="text-sm font-medium text-gray-900">{value}</p>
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
                <CardTitle className="text-lg">Proposal Details</CardTitle>
            </CardHeader>
            <CardContent>
                {isLoading ? (
                    <Loading size="sm" text="Loading proposal details..." />
                ) : (
                    <>
                        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
                            <DetailItem label="Proposal Name" value={approval.proposal_name} />
                            <DetailItem label="Department" value={approval.department} />
                            <DetailItem label="Amount" value={formatCurrency(approval.amount)} />
                            <DetailItem label="Requested By" value={approval.requester_name} />
                            <DetailItem label="Requester Email" value={approval.requester_email} />
                            <DetailItem label="Request Date" value={formatDate(approval.request_date)} />
                            <DetailItem label="Due Date" value={formatDate(approval.due_date)} />
                            <DetailItem label="Project" value={approval.project_name} />
                            <DetailItem label="Priority" value={<PriorityBadge priority={approval.priority} />} />
                            <DetailItem label="Status" value={<StatusBadge status={approval.status} />} />
                            <DetailItem label="Workflow ID" value={approval.workflow_id} />
                        </div>

                        <Collapsible className="mt-4 border-t pt-4">
                            <CollapsibleTrigger>Additional Details</CollapsibleTrigger>
                            <CollapsibleContent>
                                <div className="mt-4  space-y-4 border-gray-200">
                                    <DetailItem label="Description" value={approval.description} />
                                    <DetailItem label="Proposal Justification" value={capexProposal?.justification} />
                                    <DetailItem label="Payback ROI" value={capexProposal?.payback_roi} />
                                    <DetailItem label="Category" value={capexProposal?.category?.toUpperCase()} />
                                </div>
                            </CollapsibleContent>
                        </Collapsible>
                    </>
                )}
            </CardContent>
        </Card>
    );
}