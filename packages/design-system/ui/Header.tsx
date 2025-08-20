import React from 'react';
import { ArrowLeft } from 'lucide-react';

interface HeaderProps {
    backButton?: boolean;
    onBack?: () => void;
    title?: string;
    description?: string;
    icon?: React.ReactNode;
    rightElements?: React.ReactNode;
}

export const Header: React.FC<HeaderProps> = ({
    backButton = false,
    onBack,
    title,
    description,
    icon,
    rightElements
}) => {
    return (
        <div className="flex items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2">
                {backButton && (
                    <>
                        <button
                            onClick={onBack}
                            className="flex items-center justify-center w-8 h-8 rounded-lg bg-background border border-border hover:bg-muted transition-colors"
                            aria-label="Go back"
                        >
                            <ArrowLeft className="h-4 w-4 text-muted-foreground" />
                        </button>
                        <div className="h-6 w-px bg-border" />
                    </>
                )}
                {icon && (
                    <div className="flex items-center justify-center w-8 h-8 bg-gradient-to-br from-blue-500/20 to-blue-600/20 rounded-lg">
                        {icon}
                    </div>
                )}
                {(title || description) && (
                    <div>
                        {title && <h2 className="text-lg font-semibold">{title}</h2>}
                        {description && (
                            <p className="text-xs text-muted-foreground">{description}</p>
                        )}
                    </div>
                )}
            </div>
            {rightElements && <div className="flex items-center gap-2">{rightElements}</div>}
        </div>
    );
};