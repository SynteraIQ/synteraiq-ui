import { Check } from "lucide-react";
import { useEffect } from "react";
import { type AccountSetupFormValues } from "../../model/schema";

interface ChooseDomainsStepProps {
  stepId: string;
  setStepCompleted: (stepId: string, completed: boolean) => void;
  trigger: any; // Trigger function from parent form
  formData: AccountSetupFormValues;
  errors: any;
  onUpdateAccount: (data: Partial<AccountSetupFormValues>) => void;
}

// Available domains for display (constant data for UI)
const AVAILABLE_DOMAINS = [
  {
    id: "engineering",
    name: "Engineering",
    description: "Software development, DevOps, and technical operations",
  },
  {
    id: "finance",
    name: "Finance",
    description: "Financial planning, budgeting, and accounting processes",
  },
] as const;

export const ChooseDomainsStep = ({ stepId, setStepCompleted, formData, errors, onUpdateAccount }: ChooseDomainsStepProps) => {

  // Initialize domains array if empty
  useEffect(() => {
    if (!formData.domains) {
      onUpdateAccount({ domains: [] });
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const onToggleDomain = (domainId: string) => {
    const currentDomains = formData.domains || [];
    const isCurrentlySelected = currentDomains.includes(domainId);

    const updatedDomains = isCurrentlySelected
      ? currentDomains.filter(id => id !== domainId) // Remove if selected
      : [...currentDomains, domainId]; // Add if not selected

    onUpdateAccount({ domains: updatedDomains });
  };

  const isDomainSelected = (domainId: string) => {
    return formData.domains?.includes(domainId) || false;
  };

  // Update step completion status when domains change
  useEffect(() => {
    const isValid = formData.domains && formData.domains.length > 0;
    setStepCompleted(stepId, isValid);
  }, [formData.domains, stepId]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-foreground">Select domains to enable</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Choose which iQs you want to activate for your workspace
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {AVAILABLE_DOMAINS.map((domain) => (
          <button
            key={domain.id}
            onClick={() => onToggleDomain(domain.id)}
            className={`relative rounded-xl border-2 p-5 text-left transition-all duration-200 ${isDomainSelected(domain.id)
              ? "border-primary bg-primary/10 shadow-md scale-[1.02]"
              : "border-border bg-card hover:border-primary/50 hover:bg-accent/50 hover:shadow-sm"
              }`}
          >
            {/* Selection indicator */}
            <div className="absolute right-4 top-4">
              <div className={`flex h-6 w-6 items-center justify-center rounded-full border-2 transition-all ${isDomainSelected(domain.id)
                ? "border-primary bg-primary"
                : "border-muted-foreground/30 bg-background"
                }`}>
                {isDomainSelected(domain.id) && (
                  <Check className="h-4 w-4 text-primary-foreground" />
                )}
              </div>
            </div>

            <div className="pr-10">
              <h3 className="text-base font-semibold text-foreground">{domain.name}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">
                {domain.description}
              </p>
            </div>
          </button>
        ))}
      </div>

      <div className="rounded-xl bg-accent/30 border border-border/50 p-4">
        <p className="text-sm text-muted-foreground">
          <span className="font-medium">Tip:</span> You can change these later in the Settings.
        </p>
      </div>
    </div>
  );
};