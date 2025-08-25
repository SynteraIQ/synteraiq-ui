import { IqCard, IqCardProps } from "./IqCard";
import { Skeleton } from "@synteraiq/design-system";

export interface IqCardsListProps {
    cards: IqCardProps[];
    loading?: boolean;
    emptyMessage?: string;
}

/**
 * IqCardsList component - Displays a grid of IQ cards
 */
export const IqCardsList = ({
    cards,
    loading = false,
    emptyMessage = "No IQs available"
}: IqCardsListProps) => {
    // Show loading skeletons
    if (loading) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-4">
                {[...Array(8)].map((_, index) => (
                    <div key={index} className="h-48">
                        <Skeleton className="h-full w-full rounded-xl" />
                    </div>
                ))}
            </div>
        );
    }

    // Show empty state
    if (!cards || cards.length === 0) {
        return (
            <div className="flex items-center justify-center h-64 text-muted-foreground">
                <p>{emptyMessage}</p>
            </div>
        );
    }

    // Show cards grid
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-4">
            {cards.map((card, index) => (
                <IqCard
                    key={index}
                    {...card}
                />
            ))}
        </div>
    );
};