import React from 'react';

// Individual Tile Component
interface TileProps {
    href: string;
    title: string;
    desc: string;
    bullets: string[];
    icon: React.ComponentType<any>;
    badge?: string;
    disabled?: boolean;
    size?: 'default' | 'large';
    onClick?: () => void;
}

function Tile({
    href,
    title,
    desc,
    bullets,
    icon: Icon,
    badge,
    disabled = false,
    size = 'default',
    onClick
}: TileProps) {
    const isLarge = size === 'large';
    const content = (
        <div className={`border rounded-lg h-full transition-all cursor-pointer ${isLarge ? 'px-4 py-3' : 'px-3 py-2'
            } ${disabled
                ? 'opacity-40 bg-muted/10 border-muted cursor-not-allowed'
                : badge === 'Active'
                    ? 'hover:shadow-sm hover:border-primary/40 hover:bg-primary/[0.02] border-border'
                    : 'hover:shadow-sm hover:border-border hover:bg-muted/20 border-border'
            }`}
            onClick={disabled ? undefined : onClick}
        >
            <div className={`flex items-center ${isLarge ? 'gap-3' : 'gap-2'}`}>
                <Icon className={`${isLarge ? 'w-5 h-5' : 'w-4 h-4'} ${badge === 'Active' ? 'text-primary' : 'text-muted-foreground'}`} />
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                        <h3 className={`${isLarge ? 'text-sm' : 'text-xs'} font-medium text-foreground truncate`}>{title}</h3>
                        {badge === 'Active' && (
                            <div className={`${isLarge ? 'w-2 h-2' : 'w-1.5 h-1.5'} rounded-full bg-green-500 flex-shrink-0`} />
                        )}
                    </div>
                    <p className={`${isLarge ? 'text-[11px]' : 'text-[10px]'} text-muted-foreground truncate`}>{desc}</p>
                </div>
            </div>
        </div>
    );

    return content;
}

// Tile Grid Section Component
export interface TileGridProps {
    title: string;
    items: TileProps[];
    className?: string;
    gridClassName?: string;
    titleClassName?: string;
    spacing?: 'default' | 'compact' | 'large';
    onTileClick?: (href: string) => void;
}

export function TileGrid({
    title,
    items,
    className = '',
    gridClassName = '',
    titleClassName = '',
    spacing = 'default',
    onTileClick
}: TileGridProps) {
    const spacingClasses = {
        compact: 'mt-2',
        default: 'mt-4',
        large: 'mt-6'
    };

    const defaultGridClasses = 'grid grid-cols-1 md:grid-cols-3 gap-2';
    const defaultTitleClasses = 'text-[11px] font-medium text-muted-foreground mb-1.5';

    return (
        <div className={`${spacingClasses[spacing]} ${className}`}>
            <h4 className={`${defaultTitleClasses} ${titleClassName}`}>
                {title.toUpperCase()}
            </h4>
            <div className={`${defaultGridClasses} ${gridClassName}`}>
                {items.map((item) => (
                    <Tile
                        key={item.href + item.title}
                        {...item}
                        onClick={() => onTileClick?.(item.href)}
                    />
                ))}
            </div>
        </div>
    );
}

// Export the individual Tile component as well for flexibility
export { Tile };
export type { TileProps };
