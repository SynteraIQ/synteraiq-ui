import React from 'react';
import { ArrowLeft, Info } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '../';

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
        <div className="flex items-center justify-between gap-2 sm:gap-3 mb-4">
            <div className="flex items-center gap-1.5 sm:gap-2 flex-1 min-w-0">
                {backButton && (
                    <>
                        <button
                            onClick={onBack}
                            className="group flex items-center gap-1 sm:gap-2 px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg bg-muted/50 hover:bg-muted border border-border/50 hover:border-border transition-all duration-200 shadow-sm hover:shadow"
                            aria-label="Go back"
                        >
                            <ArrowLeft className="h-3.5 w-3.5 text-muted-foreground group-hover:text-foreground transition-colors flex-shrink-0" />
                            <span className="hidden sm:inline text-xs font-medium text-muted-foreground group-hover:text-foreground transition-colors">Back</span>
                        </button>
                        <div className="hidden sm:block h-6 w-px bg-border/50" />
                    </>
                )}
                {icon && (
                    <div className="flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 bg-gradient-to-br from-blue-500/20 to-blue-600/20 rounded-lg flex-shrink-0">
                        {icon}
                    </div>

                )}
                {(title || description) && (
                    <div className="min-w-0 flex-1">
                        {title && <h2 className="text-base sm:text-lg font-semibold truncate">
                            {title}
                            <Popover>
                                <PopoverTrigger asChild>
                                    <button className="sm:hidden ml-2 p-0.5 hover:bg-muted rounded transition-colors" type="button">
                                        <Info className="h-3 w-3 text-muted-foreground" />
                                    </button>
                                </PopoverTrigger>
                                <PopoverContent className="text-xs max-w-xs">
                                    {description}
                                </PopoverContent>
                            </Popover>
                        </h2>}
                        {description && (
                            <p className="hidden sm:block text-xs text-muted-foreground truncate sm:whitespace-normal">{description}</p>

                        )}



                    </div>
                )}
            </div>
            {rightElements && <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">{rightElements}</div>}
        </div>
    );
};