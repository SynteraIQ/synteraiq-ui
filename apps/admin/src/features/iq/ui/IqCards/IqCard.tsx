import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    CardDescription,
    CardAction,
    Button
} from "@synteraiq/design-system";
import Link from "next/link";

export interface IqCardProps {
    title: string;
    description: string;
    icon: React.ReactNode;
    href: string;
    additionalInfo?: React.ReactNode;
    action?: {
        label: string;
        icon?: React.ReactNode;
        onClick: () => void;
    }
}

/**
 * IqCard component - Displays an individual IQ card with icon, title, description and optional actions
 */
export const IqCard = ({
    title,
    description,
    icon,
    href,
    additionalInfo,
    action
}: IqCardProps) => {

    const handleActionClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        event.preventDefault();
        event.stopPropagation();
        action?.onClick();
    };


    return (
        <Link href={href} className="block group">
            <Card className="h-full transition-all duration-200 hover:shadow-lg hover:scale-[1.02] hover:border-primary/20 bg-gradient-to-br from-background to-muted/20 overflow-hidden relative">
                {/* Gradient overlay on hover */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-primary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                <CardHeader className="relative pb-4">


                    {/* Icon with enhanced styling */}
                    <div className="mb-4">
                        <div className="flex-shrink-0 w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/10 to-primary/20 flex items-center justify-center text-primary shadow-sm group-hover:shadow-md transition-shadow duration-200">
                            <span className="text-2xl">{icon}</span>
                        </div>
                    </div>

                    {/* Title and description with better typography */}
                    <div className="space-y-2">
                        <CardTitle className="text-lg font-semibold text-foreground/90 group-hover:text-primary transition-colors duration-200">
                            {title}
                        </CardTitle>
                        <CardDescription className="text-sm text-muted-foreground/80 line-clamp-2">
                            {description}
                        </CardDescription>
                    </div>
                </CardHeader>

                {additionalInfo && (
                    <CardContent className="relative pt-0 pb-4">
                        <div className="text-xs text-muted-foreground/70 border-t border-border/50 pt-3">
                            {additionalInfo}
                        </div>
                    </CardContent>
                )}
            </Card>
        </Link>
    );
};