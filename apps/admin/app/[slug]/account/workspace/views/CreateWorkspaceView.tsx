'use client';

import { Building2 } from "lucide-react";
import { FormWorkspace } from "./FormWorkspace";
import { Header, useIqPanel, IQPanelView } from "@synteraiq/design-system";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useSlug } from "@/src/providers/SlugContext";

export const CreateWorkspaceView = () => {
    const { updateActiveView, SidebarButton } = useIqPanel();
    const router = useRouter();
    const slugContext = useSlug();

    // Helper to build paths with slug
    const buildPath = (path: string) => {
        if (slugContext) {
            return slugContext.getPath(path);
        }
        return path;
    };

    const handleBack = () => {
        // Navigate back to workspaces list
        updateActiveView("list-workspaces");
    };

    const handleSuccessSubmit = (workspace: any) => {
        toast.success("Workspace created successfully");
        // Navigate to the new workspace
        router.push(buildPath(`/workspace/${workspace.slug}`));
    };

    const handleErrorSubmit = (error: Error) => {
        // Don't navigate away on error - keep the form open
        console.error("Workspace creation error:", error);
        // Error toast is already shown by FormWorkspace
    };

    return <IQPanelView>
        <Header
            backButton
            onBack={handleBack}
            title="Create Workspace"
            description="Set up a new workspace for your team or project"
            icon={<Building2 className="h-4 w-4 text-blue-600" />}
            rightElements={(
                <SidebarButton />
            )}
        />
        <FormWorkspace 
            onSuccessSubmit={handleSuccessSubmit} 
            onErrorSubmit={handleErrorSubmit} 
        />
    </IQPanelView>
};