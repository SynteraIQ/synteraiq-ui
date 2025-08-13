import * as React from 'react';
import { cn } from "@synteraiq/design-system/utils";
import { Card } from "@synteraiq/design-system/components";
import { CheckCircle2, Circle } from 'lucide-react';

export interface CategorySelectorProps {
  value: 'budgeted' | 'unbudgeted';
  onChange: (value: 'budgeted' | 'unbudgeted') => void;
  className?: string;
}

export const CategorySelector = React.forwardRef<HTMLDivElement, CategorySelectorProps>(
  ({ value, onChange, className }, ref) => {
    const categories = [
      {
        id: 'budgeted' as const,
        title: 'Budgeted',
        description: 'This project is included in the approved budget',
        color: 'blue'
      },
      {
        id: 'unbudgeted' as const,
        title: 'Unbudgeted',
        description: 'This project requires additional budget approval',
        color: 'orange'
      }
    ];

    return (
      <div ref={ref} className={cn("space-y-3", className)}>
        <label className="text-sm font-medium text-gray-700">
          Category
        </label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {categories.map((category) => {
            const isSelected = value === category.id;
            return (
              <Card
                key={category.id}
                onClick={() => onChange(category.id)}
                className={cn(
                  "p-4 cursor-pointer transition-all duration-200",
                  isSelected 
                    ? category.color === 'blue'
                      ? "ring-2 ring-blue-500 bg-blue-50"
                      : "ring-2 ring-orange-500 bg-orange-50"
                    : "hover:shadow-md"
                )}
              >
                <div className="flex items-start gap-3">
                  {isSelected ? (
                    <CheckCircle2 className={cn(
                      "h-5 w-5 mt-0.5",
                      category.color === 'blue' ? "text-blue-500" : "text-orange-500"
                    )} />
                  ) : (
                    <Circle className="h-5 w-5 mt-0.5 text-gray-400" />
                  )}
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">
                      {category.title}
                    </h3>
                    <p className="text-sm text-gray-600 mt-1">
                      {category.description}
                    </p>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    );
  }
);

CategorySelector.displayName = 'CategorySelector';