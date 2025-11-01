import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../../../utils";

const loadingVariants = cva(
  "flex flex-col items-center justify-center",
  {
    variants: {
      size: {
        sm: "min-h-[200px]",
        md: "min-h-[400px]",
        lg: "min-h-[600px]",
        full: "min-h-screen",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

const spinnerVariants = cva(
  "animate-spin rounded-full border-b-2",
  {
    variants: {
      size: {
        sm: "h-8 w-8",
        md: "h-12 w-12",
        lg: "h-16 w-16",
        xl: "h-20 w-20",
      },
      color: {
        primary: "border-orange-500",
        secondary: "border-green-500",
        gray: "border-gray-500",
        white: "border-white",
      },
    },
    defaultVariants: {
      size: "md",
      color: "primary",
    },
  }
);

const textVariants = cva(
  "mt-4",
  {
    variants: {
      size: {
        sm: "text-sm",
        md: "text-base",
        lg: "text-lg",
        xl: "text-xl",
      },
      color: {
        primary: "text-gray-600",
        secondary: "text-gray-500",
        white: "text-white",
      },
    },
    defaultVariants: {
      size: "md",
      color: "primary",
    },
  }
);

export interface LoadingProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof loadingVariants> {
  /**
   * The size of the spinner
   */
  spinnerSize?: VariantProps<typeof spinnerVariants>["size"];
  /**
   * The color of the spinner
   */
  spinnerColor?: VariantProps<typeof spinnerVariants>["color"];
  /**
   * The text to display below the spinner
   */
  text?: string;
  /**
   * The size of the text
   */
  textSize?: VariantProps<typeof textVariants>["size"];
  /**
   * The color of the text
   */
  textColor?: VariantProps<typeof textVariants>["color"];
  /**
   * Whether to show a background overlay
   */
  overlay?: boolean;
  /**
   * Custom spinner className
   */
  spinnerClassName?: string;
  /**
   * Custom text className
   */
  textClassName?: string;
}

/**
 * Loading component for displaying loading states with customizable spinner and text.
 * 
 * @example
 * ```tsx
 * // Basic usage
 * <Loading />
 * 
 * // With custom text
 * <Loading text="Loading data..." />
 * 
 * // Full screen with overlay
 * <Loading size="full" overlay text="Please wait..." />
 * 
 * // Custom colors and sizes
 * <Loading 
 *   size="lg" 
 *   spinnerSize="xl" 
 *   spinnerColor="secondary" 
 *   text="Processing..." 
 *   textSize="lg"
 * />
 * ```
 */
const Loading = React.forwardRef<HTMLDivElement, LoadingProps>(
  ({ 
    className, 
    size,
    spinnerSize,
    spinnerColor,
    text = "Loading...",
    textSize,
    textColor,
    overlay = false,
    spinnerClassName,
    textClassName,
    ...props 
  }, ref) => {
    const content = (
      <div 
        ref={ref}
        className={cn(loadingVariants({ size }), className)}
        {...props}
      >
        <div className={cn(spinnerVariants({ size: spinnerSize, color: spinnerColor }), spinnerClassName)} />
        {text && (
          <p className={cn(textVariants({ size: textSize, color: textColor }), textClassName)}>
            {text}
          </p>
        )}
      </div>
    );

    if (overlay) {
      return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
          {content}
        </div>
      );
    }

    return content;
  }
);

Loading.displayName = "Loading";

export { Loading, loadingVariants, spinnerVariants, textVariants };