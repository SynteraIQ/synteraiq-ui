import * as LucideIcons from 'lucide-react';

/**
 * Props for the DynamicIcon component
 */
interface DynamicIconProps {
    /** Name of the Lucide icon to render */
    name: string;

    /** Optional className for styling */
    className?: string;
}

/**
 * DynamicIcon - Dynamically loads and renders Lucide icons by name
 * 
 * Features:
 * - Loads any Lucide icon by string name
 * - Fallback to HelpCircle if icon not found
 * - Supports all standard icon props via className
 * 
 * @example
 * ```tsx
 * <DynamicIcon name="FileSignature" className="h-4 w-4 text-blue-500" />
 * <DynamicIcon name="UserCheck" className="h-3.5 w-3.5 text-white" />
 * ```
 */
export function DynamicIcon({ name, className }: DynamicIconProps) {
    // Type assertion needed for dynamic icon lookup
    const Icon = (LucideIcons as any)[name];

    // Fallback to HelpCircle if icon not found
    if (!Icon) {
        return <LucideIcons.HelpCircle className={className} />;
    }

    return <Icon className={className} />;
}

