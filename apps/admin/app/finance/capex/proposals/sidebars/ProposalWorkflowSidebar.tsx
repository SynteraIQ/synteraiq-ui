'use client';

import { useMutateSubmitProposal } from "@/src/features/proposals/api/useMutateSubmitProposal";
import { WorkflowVerticalStepsPanel } from '@/src/features/workflow/ui/WorkflowVerticalStepsPanel';
import { Button, Separator, StatusBadge, beautifyText, formatCurrency, formatDate, useIqPanel, Badge } from "@synteraiq/design-system";
import {
    ArrowRight,
    Building2,
    Calendar,
    Clock,
    DollarSign,
    FileText,
    Tag,
    User,
    Hash,
    Layers,
    AlertCircle
} from 'lucide-react';
import { useEffect } from "react";
import { toast } from "sonner";
import { useProposalIQ } from "../ProposalIQContext";


export const ProposalWorkflowSidebar = () => {
    const { selectedProposal, setSelectedProposal, proposals } = useProposalIQ();
    const { setIsSidebarOpen } = useIqPanel();
    const submitMutation = useMutateSubmitProposal();

    // Handle proposal submission
    const handleSubmit = async (proposalId: string) => {
        try {
            await submitMutation.mutateAsync({
                proposalId,
                notes: 'Submitted for approval'
            });
            toast.success('Proposal submitted for approval');
            setIsSidebarOpen(false);
            setSelectedProposal(null);
        } catch (error) {
            toast.error('Failed to submit proposal');
            console.error('Submit error:', error);
        }
    };

    useEffect(() => {
        if (!selectedProposal && proposals.length > 0) {
            setSelectedProposal(proposals[0]);
        }
    }, []);

    if (!selectedProposal) {
        return (
            <div className="flex flex-col items-center justify-center h-full bg-muted/5">
                <FileText className="h-12 w-12 text-muted-foreground/20 mb-4" />
                <p className="text-sm font-medium text-muted-foreground">No proposal selected</p>
                <p className="text-xs text-muted-foreground/60 mt-1">Choose a proposal to view its details</p>
            </div>
        );
    }

    return (
        <div className="h-full flex flex-col">
            {/* Header */}
            <div className="border-b">
                {/* Title section */}
                <div className="p-4 bg-gradient-to-r from-background to-muted/10">
                    <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                            <h3 className="text-base font-semibold text-foreground">
                                {selectedProposal.name}
                            </h3>
                            {selectedProposal.justification && (
                                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                                    {selectedProposal.justification}
                                </p>
                            )}
                        </div>
                        <StatusBadge
                            status={selectedProposal.status as any}
                            className="ml-2"
                        />
                    </div>
                </div>
                
                {/* Key Information Grid */}
                <div className="px-4 py-3 bg-muted/5 grid grid-cols-2 gap-3 text-xs">
                    {/* Requester */}
                    <div className="flex items-center gap-2">
                        <User className="h-3.5 w-3.5 text-muted-foreground" />
                        <div>
                            <span className="text-muted-foreground">Requester: </span>
                            <span className="text-foreground font-medium text-xs">
                                {selectedProposal.requester_name || selectedProposal.submitter_name || 'Unknown'}
                            </span>
                        </div>
                    </div>
                    
                    {/* Department */}
                    <div className="flex items-center gap-2">
                        <Building2 className="h-3.5 w-3.5 text-muted-foreground" />
                        <div>
                            <span className="text-muted-foreground">Department: </span>
                            <span className="text-foreground font-medium text-xs">
                                {selectedProposal.department || selectedProposal.department_name || selectedProposal.workspace_name || '-'}
                            </span>
                        </div>
                    </div>
                    
                    {/* Budget */}
                    <div className="flex items-center gap-2">
                        <Hash className="h-3.5 w-3.5 text-muted-foreground" />
                        <div>
                            <span className="text-muted-foreground">Budget: </span>
                            <span className="text-foreground font-semibold text-sm">
                                {formatCurrency(selectedProposal.budget_requested || selectedProposal.budget_base)}
                            </span>
                        </div>
                    </div>
                    
                    {/* Priority */}
                    <div className="flex items-center gap-2">
                        <AlertCircle className="h-3.5 w-3.5 text-muted-foreground" />
                        <div>
                            <span className="text-muted-foreground">Priority: </span>
                            <Badge className="text-xs py-0 px-1.5" variant={
                                selectedProposal.priority === 'high' ? 'destructive' :
                                selectedProposal.priority === 'medium' ? 'warning' :
                                'secondary'
                            }>
                                {selectedProposal.priority_display || selectedProposal.priority || 'Medium'}
                            </Badge>
                        </div>
                    </div>
                    
                    {/* Progress */}
                    <div className="flex items-center gap-2">
                        <Layers className="h-3.5 w-3.5 text-muted-foreground" />
                        <div>
                            <span className="text-muted-foreground">Progress: </span>
                            <span className="text-foreground font-medium text-xs">
                                {selectedProposal.current_step && selectedProposal.total_steps ? 
                                    `Step ${selectedProposal.current_step} of ${selectedProposal.total_steps}` : 
                                    'Not started'
                                }
                            </span>
                        </div>
                    </div>
                    
                    {/* Submitted Date */}
                    <div className="flex items-center gap-2">
                        <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                        <div>
                            <span className="text-muted-foreground">Submitted: </span>
                            <span className="text-foreground font-medium text-xs">
                                {selectedProposal.submitted_at ? 
                                    formatDate(selectedProposal.submitted_at, { style: 'short' }) : 
                                    'Draft'
                                }
                            </span>
                        </div>
                    </div>
                </div>
                
                {/* Submit Button for Draft */}
                {selectedProposal.status === 'draft' && (
                    <div className="p-3 border-t bg-muted/5">
                        <Button
                            className="w-full"
                            size="sm"
                            onClick={() => handleSubmit(selectedProposal.id)}
                            disabled={submitMutation.isPending}
                        >
                            <ArrowRight className="h-4 w-4 mr-2" />
                            Submit for Approval
                        </Button>
                    </div>
                )}
            </div>

            {/* Scrollable Content Area */}
            <div className="flex-1 overflow-y-auto p-4">
                <div className="space-y-4">
                    {/* Current Stage Info */}
                    {selectedProposal.workflow_stage && (
                        <div className="p-3 bg-primary/5 rounded-lg border border-primary/20">
                            <p className="text-xs font-medium text-primary mb-1">Current Stage</p>
                            <p className="text-sm font-semibold text-foreground">
                                {selectedProposal.workflow_stage}
                            </p>
                        </div>
                    )}
                    
                    {/* Workflow Steps */}
                    <div>
                        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                            Approval Workflow
                        </h4>
                        <WorkflowVerticalStepsPanel workflowInstanceId={selectedProposal.workflow_run_id} />
                    </div>
                </div>
            </div>
        </div>
    );
};