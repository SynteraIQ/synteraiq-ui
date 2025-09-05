import { Label, Input, Description } from "@synteraiq/design-system";
import { useEffect } from "react";
import { type AccountSetupFormValues } from "../../model/schema";

interface WorkspaceStepProps {
  formData: AccountSetupFormValues;
  errors: any;
  onUpdateWorkspace: (field: "workspaceName" | "region", value: string) => void;
  stepId: string;
  setStepCompleted: (stepId: string, completed: boolean) => void;
}

export const WorkspaceStep = ({ formData, errors, onUpdateWorkspace, stepId, setStepCompleted }: WorkspaceStepProps) => {
  // Update step completion status when workspace fields change
  useEffect(() => {
    const isValid = formData.workspaceName.trim().length >= 2 && formData.region.trim().length >= 1;
    setStepCompleted(stepId, isValid);
  }, [formData.workspaceName, formData.region, stepId]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-foreground">Configure your workspace</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Set up your workspace name and region
        </p>
      </div>

      <div className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="workspace-name" className="text-sm font-medium text-foreground">
            Workspace name
          </Label>
          <Input
            id="workspace-name"
            type="text"
            placeholder="e.g., Airports, Manufacturing, Healthcare"
            value={formData.workspaceName}
            onChange={(e) => onUpdateWorkspace("workspaceName", e.target.value)}
            className="h-11 text-base"
          />
          {errors.workspaceName && (
            <Description error>{errors.workspaceName.message}</Description>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="region" className="text-sm font-medium text-foreground">
            Region
          </Label>
          <Input
            id="region"
            type="text"
            placeholder="e.g., Hyderabad, Mumbai, Bangalore"
            value={formData.region}
            onChange={(e) => onUpdateWorkspace("region", e.target.value)}
            className="h-11 text-base"
          />
          {errors.region && (
            <Description error>{errors.region.message}</Description>
          )}
        </div>
      </div>

      <div className="rounded-xl bg-accent/30 border border-border/50 p-4">
        <p className="text-sm text-muted-foreground">
          <span className="font-medium">Tip:</span> You can change these later in Settings.
        </p>
      </div>
    </div>
  );
};