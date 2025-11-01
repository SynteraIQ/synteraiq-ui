import * as React from "react"
import { Button as ShadcnButton } from "../../../../shadcn"
import { Loader } from "lucide-react";
import { cn } from "../../../../utils";



function Button({
  className,
  disabled = false,
  loading = false,
  type = "button",
  ...props
}: React.ComponentProps<typeof ShadcnButton> & {
  loading?: boolean;
}) {

  return (
    <ShadcnButton

      disabled={disabled || loading}
      className={cn(className, disabled || loading ? "opacity-50 cursor-not-allowed" : "cursor-pointer")}
      type={type}
      {...props}
    >
      {loading ? (
        <span className="flex items-center gap-2">
          <Loader className="animate-spin [animation-duration:1.4s]  size-4 mr-2" />
          Loading
        </span>
      ) : (
        props.children
      )}
    </ShadcnButton>
  )
}

export { Button }

