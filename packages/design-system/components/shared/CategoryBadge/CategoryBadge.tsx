import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../../utils";

const categoryBadgeVariants = cva(
  "inline-flex items-center rounded font-medium",
  {
    variants: {
      category: {
        // Blue for budgeted (planned/allocated) - distinct from green "Approved" status
        budgeted: "bg-sky-100 text-sky-800 dark:bg-sky-900/30 dark:text-sky-400",
        // Amber for unbudgeted (needs attention/caution)
        unbudgeted: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400",
        default: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400",
      },
      size: {
        sm: "px-1.5 py-0.5 text-[10px]",
        md: "px-2 py-0.5 text-xs",
        lg: "px-2.5 py-1 text-sm",
      },
    },
    defaultVariants: {
      category: "default",
      size: "md",
    },
  }
);

export type CategoryType = "budgeted" | "unbudgeted";

export interface CategoryBadgeProps
  extends Omit<React.HTMLAttributes<HTMLSpanElement>, "category">,
    Omit<VariantProps<typeof categoryBadgeVariants>, "category"> {
  /**
   * The category value - "budgeted" or "unbudgeted" (or any string, will be normalized)
   */
  category?: string | null;
  /**
   * Custom text to display instead of formatted category
   */
  text?: string;
  /**
   * Size variant
   */
  size?: "sm" | "md" | "lg";
}

/**
 * Formats category text with proper capitalization
 */
const formatCategoryText = (category: string): string => {
  if (!category) return "";
  return category.charAt(0).toUpperCase() + category.slice(1).toLowerCase();
};

/**
 * CategoryBadge component for displaying proposal categories with consistent styling.
 *
 * @example
 * ```tsx
 * <CategoryBadge category="budgeted" />
 * <CategoryBadge category="unbudgeted" size="sm" />
 * <CategoryBadge category="budgeted" text="Custom Text" />
 * ```
 */
const CategoryBadge = React.forwardRef<HTMLSpanElement, CategoryBadgeProps>(
  ({ className, category, text, size, ...props }, ref) => {
    if (!category) {
      return <span className={cn("text-xs text-muted-foreground", className)} {...props}>—</span>;
    }

    // Normalize category for matching
    const normalizedCategory = category.toLowerCase() as CategoryType;
    const categoryVariant = normalizedCategory === "budgeted" || normalizedCategory === "unbudgeted"
      ? normalizedCategory
      : "default";

    return (
      <span
        ref={ref}
        className={cn(categoryBadgeVariants({ category: categoryVariant, size }), className)}
        {...props}
      >
        {text || formatCategoryText(category)}
      </span>
    );
  }
);

CategoryBadge.displayName = "CategoryBadge";

export { CategoryBadge, categoryBadgeVariants };
