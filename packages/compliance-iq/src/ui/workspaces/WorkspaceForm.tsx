import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Checkbox, Description, Input, Label, Textarea, generateSlug, Badge } from "@synteraiq/design-system";
import { Building2, Edit2, FileText, Plus, Loader2, AlertCircle, TrendingUp, MapPin, Grid3x3, BookOpen, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import type { Workspace } from "../../client/types";

// Interface for IQ Module
export interface IQModuleOption {
    id: string;
    name: string;
    description: string;
    category: string;
    is_foundation: boolean;
    dependencies: string[];
    features: string[];
    status: 'available' | 'coming_soon' | 'beta';
    icon: string;
    color: string;
    pricing_tier?: string;
    monthly_price?: number;
    // Add optional domain to display grouping
    domain?: string;
}

// Fallback IQ Module options (used when API is unavailable)
export const FALLBACK_IQ_MODULE_OPTIONS: IQModuleOption[] = [
    {
        id: 'capex',
        name: 'CapExIQ',
        description: 'Streamline capital expenditure planning, approvals, and tracking',
        category: 'Finance',
        is_foundation: false,
        dependencies: ['knowledge'],
        features: [],
        status: 'available',
        icon: 'currency-dollar',
        color: '#059669',
        domain: 'Finance'
    },
    {
        id: 'field',
        name: 'FieldIQ',
        description: 'Optimize field operations with real-time data collection',
        category: 'Operations',
        is_foundation: false,
        dependencies: ['knowledge'],
        features: [],
        status: 'available',
        icon: 'map',
        color: '#DC2626',
        domain: 'Engineering'
    }
];

// Zod schema for workspace form validation
export const workspaceFormSchema = z.object({
    name: z
        .string()
        .min(1, "Name is required")
        .min(2, "Name must be at least 2 characters")
        .max(50, "Name must be less than 50 characters"),
    slug: z
        .string()
        .min(1, "Slug is required")
        .min(2, "Slug must be at least 2 characters")
        .max(50, "Slug must be less than 50 characters")
        .regex(/^[a-z0-9-]+$/, "Slug can only contain lowercase letters, numbers, and hyphens"),
    description: z
        .string()
        .max(200, "Description must be less than 200 characters")
        .optional(),
    is_default: z.boolean(),
    type: z.string().optional(),
    iq_modules: z.array(z.string()).min(1, "Please select at least one IQ module")
});

// Export the inferred type from the schema
export type WorkspaceFormData = z.infer<typeof workspaceFormSchema>;

interface WorkspaceFormProps {
    onSubmit: (formData: WorkspaceFormData) => void;
    onCancel?: () => void;
    isLoading?: boolean;
    initialData?: Partial<WorkspaceFormData>;
    isEditMode?: boolean;
    submitText?: string;
    compact?: boolean;
    iqModules?: IQModuleOption[];
    isLoadingModules?: boolean;
    modulesError?: string;
    enabledModules?: string[];
    formError?: string; // not used when parent shows top-level error
}

export const WorkspaceForm = ({
    onSubmit,
    onCancel,
    isLoading = false,
    initialData,
    isEditMode = false,
    submitText = "Create Workspace",
    compact = false,
    iqModules,
    isLoadingModules = false,
    modulesError,
    enabledModules = [],
    formError
}: WorkspaceFormProps) => {
    // State for IQ module selection - ensure it's always an array
    const [selectedModules, setSelectedModules] = useState<string[]>(() => {
        const modules = initialData?.iq_modules;
        if (Array.isArray(modules)) {
            return modules;
        }
        return [];
    });

    // Use provided IQ modules or fallback
    const availableModules = iqModules || FALLBACK_IQ_MODULE_OPTIONS;

    // Module icon resolver - keeps icons relevant per module
    const getModuleIcon = (module: IQModuleOption) => {
        const id = (module.id || '').toLowerCase();
        const icon = (module.icon || '').toLowerCase();

        if (id.includes('capex') || icon === 'trending-up' || icon === 'trending_up') {
            return <TrendingUp className="h-5 w-5" />;
        }
        if (id.includes('field') || icon === 'map-pin' || icon === 'map') {
            return <MapPin className="h-5 w-5" />;
        }
        if (id.includes('knowledge') || icon === 'book-open') {
            return <BookOpen className="h-5 w-5" />;
        }
        return <Grid3x3 className="h-5 w-5" />;
    };

    const {
        control,
        register,
        handleSubmit,
        watch,
        setValue,
        formState: { errors, isValid }
    } = useForm<WorkspaceFormData>({
        resolver: zodResolver(workspaceFormSchema),
        mode: "onChange",
        defaultValues: {
            name: "",
            slug: "",
            description: "",
            is_default: false,
            type: initialData?.type as any,
            iq_modules: [],
            ...initialData
        }
    });

    // Auto-generate slug from name
    const watchName = watch("name");
    useEffect(() => {
        if (!isEditMode && watchName) {
            const generatedSlug = generateSlug(watchName);
            setValue('slug', generatedSlug, { shouldValidate: true });
        }
    }, [watchName, setValue, isEditMode]);

    // Initialize iq_modules value on mount
    useEffect(() => {
        if (selectedModules.length > 0) {
            setValue('iq_modules', selectedModules, { shouldValidate: true });
        }
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    // Toggle IQ module selection
    const toggleIQModule = (moduleId: string) => {
        setSelectedModules(prev => {
            // Ensure prev is an array
            const currentModules = Array.isArray(prev) ? prev : [];
            const newModules = currentModules.includes(moduleId)
                ? currentModules.filter(m => m !== moduleId)
                : [...currentModules, moduleId];

            // Update form value
            setValue('iq_modules', newModules, { shouldValidate: true });
            return newModules;
        });
    };

    const onSubmitForm = (data: WorkspaceFormData) => {
        onSubmit(data);
    };

    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        e.stopPropagation();
        handleSubmit(onSubmitForm)(e);
    };

    const containerPaddingY = compact ? 'py-2' : 'py-4';
    const innerMaxWidth = compact ? 'max-w-lg' : 'max-w-xl';
    const innerPaddingX = compact ? 'px-3' : 'px-4';
    const formGap = compact ? 'space-y-2.5' : 'space-y-3';

    return (
        <div className={`flex justify-center ${containerPaddingY}`}>
            <div className={`w-full ${innerMaxWidth} ${innerPaddingX}`}>
                <form onSubmit={handleFormSubmit} className={formGap}>
                    {/* Parent dialog shows top-level error banner for consistency */}
                    {/* Hidden fields */}
                    <input type="hidden" {...register("slug")} />

                    {/* Name Field */}
                    <div>
                        <Label htmlFor="name" className="text-sm flex items-center mb-1">
                            <Building2 className="h-3.5 w-3.5 mr-1.5" />
                            Workspace Name <span className="text-destructive ml-1">*</span>
                        </Label>
                        <Input
                            id="name"
                            type="text"
                            {...register("name")}
                            placeholder="e.g., Finance Team"
                            className={`h-9 ${errors.name ? "border-destructive" : ""}`}
                        />
                        {errors.name && (
                            <Description error className="mt-1">{errors.name.message}</Description>
                        )}
                    </div>

                    {/* Description Field */}
                    <div>
                        <Label htmlFor="description" className="text-sm flex items-center mb-1">
                            <FileText className="h-3.5 w-3.5 mr-1.5" />
                            Description
                        </Label>
                        <Textarea
                            id="description"
                            {...register("description")}
                            placeholder="Brief description of the workspace"
                            rows={compact ? 2 : 3}
                            className={`resize-none ${errors.description ? "border-destructive" : ""}`}
                        />
                        {errors.description && (
                            <Description error className="mt-1">{errors.description.message}</Description>
                        )}
                    </div>

                    {/* IQ Module Selection */}
                    <div>
                        <Label className="text-sm mb-1 block">
                            IQ Modules <span className="text-destructive ml-1">*</span>
                            <span className="text-xs text-muted-foreground font-normal ml-2">Select one or more</span>
                        </Label>

                        {isLoadingModules ? (
                            <div className="flex items-center justify-center py-8 border-2 border-dashed border-border rounded-lg">
                                <div className="text-center">
                                    <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-muted-foreground" />
                                    <p className="text-xs text-muted-foreground">Loading available modules...</p>
                                </div>
                            </div>
                        ) : modulesError ? (
                            <div className="flex items-center gap-2 p-3 bg-destructive/10 border border-destructive/20 rounded-md">
                                <AlertCircle className="h-4 w-4 text-destructive flex-shrink-0" />
                                <p className="text-xs text-destructive">{modulesError}</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                {availableModules
                                    .filter(module => module.status === 'available' || module.status === 'beta')
                                    .map((module) => {
                                        // "Enabled" reflects workspace deployment; not relevant on create screen
                                        const isSelected = Array.isArray(selectedModules) && selectedModules.includes(module.id);
                                        const isAvailable = module.status === 'available';
                                        const isBeta = module.status === 'beta';
                                        const isFoundation = module.is_foundation;

                                        return (
                                            <div
                                                key={module.id}
                                                onClick={() => (isAvailable || isBeta) && toggleIQModule(module.id)}
                                                className={`
                                                    p-2.5 rounded-lg border transition-all relative cursor-pointer
                                                    ${!isAvailable && !isBeta
                                                        ? 'border-border/50 bg-muted/30 cursor-not-allowed opacity-60'
                                                        : isSelected
                                                            ? 'border-primary bg-primary/5 shadow-sm'
                                                            : 'border-border hover:border-primary/50 hover:bg-accent/50'
                                                    }
                                                `}
                                                style={{
                                                    borderColor: isSelected ? module.color : undefined
                                                }}
                                            >
                                                <div className="flex items-start gap-2.5">
                                                    <div
                                                        className="w-7 h-7 rounded-lg flex items-center justify-center"
                                                        style={{ backgroundColor: `${module.color}20`, color: module.color }}
                                                    >
                                                        {/* shrink icon */}
                                                        <span className="inline-flex items-center justify-center">
                                                            {getModuleIcon(module)}
                                                        </span>
                                                    </div>
                                                    <div className="flex-1">
                                                        <div className="font-medium text-sm flex items-center gap-1.5 flex-wrap">
                                                            {module.name}
                                                            {isFoundation && (
                                                                <Badge variant="outline" className="text-[10px] px-1 py-0">
                                                                    Foundation
                                                                </Badge>
                                                            )}
                                                            {isBeta && (
                                                                <Badge variant="secondary" className="text-[10px] px-1 py-0">
                                                                    Beta
                                                                </Badge>
                                                            )}
                                                            {isSelected && (
                                                                <Badge className="text-[10px] px-1 py-0">
                                                                    Selected
                                                                </Badge>
                                                            )}
                                                        </div>
                                                        <div className="text-xs text-muted-foreground mt-0.5 leading-snug">
                                                            {module.description}
                                                        </div>
                                                        {module.domain && (
                                                            <div className="text-[11px] text-muted-foreground mt-1">
                                                                Domain: {module.domain}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                            </div>
                        )}

                        {errors.iq_modules && (
                            <Description error className="mt-2">{errors.iq_modules.message}</Description>
                        )}
                    </div>

                    {/* Workspace Type (Optional) */}
                    <div>
                        <Label className="text-sm mb-1 block">Workspace Type <span className="text-muted-foreground text-xs">(optional)</span></Label>
                        <select
                            className="h-9 w-full border rounded px-2 text-sm bg-background"
                            value={(watch as any)('type') || ''}
                            onChange={(e) => setValue('type' as any, e.target.value as any, { shouldValidate: true })}
                        >
                            <option value="">Select type (optional)</option>
                            <option value="personal">Personal</option>
                            <option value="location">Location</option>
                            <option value="business_unit">Business unit</option>
                            <option value="department">Department</option>
                            <option value="project">Project</option>
                            <option value="other">Other</option>
                        </select>
                    </div>

                    {/* Set as default (compact) */}
                    <div className="pt-1">
                        <Controller
                            control={control}
                            name="is_default"
                            render={({ field }) => (
                                <label className="inline-flex items-center gap-2 text-xs text-foreground cursor-pointer select-none">
                                    <Checkbox id="is_default" checked={!!field.value} onCheckedChange={field.onChange} />
                                    <span>Set as default workspace</span>
                                </label>
                            )}
                        />
                    </div>

                    {/* Is Default Checkbox (hidden during create to simplify flow) */}

                    {/* Action Buttons */}
                    <div className="flex items-center gap-2 pt-2.5">
                        {onCancel && (
                            <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={onCancel}
                                disabled={isLoading}
                            >
                                Cancel
                            </Button>
                        )}
                        <Button
                            type="submit"
                            size="sm"
                            variant="default"
                            disabled={isLoading || !isValid}
                        >
                            {isEditMode ? <Edit2 className="h-4 w-4 mr-1.5" /> : <Plus className="h-4 w-4 mr-1.5" />}
                            {isLoading ? "Loading..." : submitText}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};