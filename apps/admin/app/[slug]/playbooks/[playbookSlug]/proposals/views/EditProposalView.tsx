'use client';

import { exportWithPermissions } from "@/src/features/platform/compliance/hoc/export-with-permissions";
import { FormProposal } from "@/src/features/playbooks/capex/proposals/ui/FormProposal";
import { PERMISSIONS } from "@synteraiq/compliance-iq";
import { useIqPanel } from "@synteraiq/design-system";
import { PlaybookIQPanelView } from '../../components/PlaybookIQPanelView';
import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";

export const EditProposalViewComponent = () => {
  const searchParams = useSearchParams();
  const { viewProps, updateActiveView } = useIqPanel();

  // Get proposalId from viewProps (when navigating from list) or URL (e.g. ?view=edit-proposal&proposalId=xxx)
  const proposalId = viewProps?.proposalId ?? searchParams?.get('proposalId') ?? '';

  const handleBack = () => {
    // Close the panel and navigate back to proposals list
    updateActiveView("list-proposals");
  };

  const handleSuccessSubmit = (opts?: { draft?: boolean }) => {
    if (opts?.draft) {
      toast.success("Proposal saved as draft");
    } else {
      toast.success("Proposal updated successfully");
    }
    handleBack();
  };

  const handleErrorSubmit = (error: Error) => {
    // Don't navigate away on error - keep the form open
    console.error("Proposal update error:", error);
    // Error toast is already shown by FormProposal
  };

  useEffect(() => {
    if (!proposalId || proposalId === '') {
      console.warn("EditProposalView: No proposalId found, redirecting to list");
      toast.error("Proposal not found");
      handleBack();
      return;
    }
  }, [proposalId]);

  // Don't render form until we have a valid proposalId (avoids create flow being used)
  if (!proposalId || proposalId === '') {
    return (
      <PlaybookIQPanelView>
        <div className="flex items-center justify-center p-8 text-muted-foreground">Loading...</div>
      </PlaybookIQPanelView>
    );
  }

  return <PlaybookIQPanelView >

    <FormProposal
      key={proposalId || 'new'}
      onSuccessSubmit={handleSuccessSubmit}
      onErrorSubmit={handleErrorSubmit}
      onCancel={handleBack}
      proposalIdToEdit={proposalId}
    />
  </PlaybookIQPanelView>
};

export const EditProposalView = exportWithPermissions(EditProposalViewComponent, [PERMISSIONS.CAPEX_PROPOSAL.UPDATE]);
