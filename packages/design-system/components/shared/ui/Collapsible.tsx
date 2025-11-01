"use client"

import * as React from "react"
import { 
  Collapsible as ShadcnCollapsible, 
  CollapsibleContent as ShadcnCollapsibleContent, 
  CollapsibleTrigger as ShadcnCollapsibleTrigger 
} from "../../../shadcn"
import { cn } from "../../../utils/cn"
import { ChevronDown } from "lucide-react"

interface CollapsibleProps extends React.ComponentProps<typeof ShadcnCollapsible> {
  className?: string
  children?: React.ReactNode
}

interface CollapsibleTriggerProps extends React.ComponentProps<typeof ShadcnCollapsibleTrigger> {
  className?: string
  showIcon?: boolean
  iconClassName?: string
  children?: React.ReactNode
}

interface CollapsibleContentProps extends React.ComponentProps<typeof ShadcnCollapsibleContent> {
  className?: string
  animationDuration?: number
  children?: React.ReactNode
}

const Collapsible = React.forwardRef<
  React.ElementRef<typeof ShadcnCollapsible>,
  CollapsibleProps
>(({ className, ...props }, ref) => {
  return (
    <ShadcnCollapsible
      ref={ref}
      className={cn("relative", className)}
      {...props}
    />
  )
})
Collapsible.displayName = "Collapsible"

const CollapsibleTrigger = React.forwardRef<
  React.ElementRef<typeof ShadcnCollapsibleTrigger>,
  CollapsibleTriggerProps
>(({ className, showIcon = true, iconClassName, children, ...props }, ref) => {
  const [isOpen, setIsOpen] = React.useState(false)

  return (
    <ShadcnCollapsibleTrigger
      ref={ref}
      onClick={() => setIsOpen(!isOpen)}
      className={cn(
        "flex w-full items-center justify-between py-2 font-medium transition-all hover:underline [&[data-state=open]>svg]:rotate-180",
        className
      )}
      {...props}
    >
      {children}
      {showIcon && (
        <ChevronDown 
          className={cn(
            "h-4 w-4 shrink-0 transition-transform duration-300 ease-in-out",
            iconClassName
          )}
        />
      )}
    </ShadcnCollapsibleTrigger>
  )
})
CollapsibleTrigger.displayName = "CollapsibleTrigger"

const CollapsibleContent = React.forwardRef<
  React.ElementRef<typeof ShadcnCollapsibleContent>,
  CollapsibleContentProps
>(({ className, animationDuration = 300, children, ...props }, ref) => {
  return (
    <ShadcnCollapsibleContent
      ref={ref}
      className={cn(
        "overflow-hidden transition-all duration-300 ease-in-out",
        "data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:slide-out-to-top-2",
        "data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-top-2",
        className
      )}
      {...props}
    >
      <div className="pb-4 pt-0">
        {children}
      </div>
    </ShadcnCollapsibleContent>
  )
})
CollapsibleContent.displayName = "CollapsibleContent"

export { Collapsible, CollapsibleTrigger, CollapsibleContent }
