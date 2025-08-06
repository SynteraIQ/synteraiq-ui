import * as React from "react"
import { Button as ShadcnButton } from "../../../shadcn"
import { Loader } from "lucide-react";



function Button({
  className,
  loading = false,
  ...props
}: React.ComponentProps<typeof ShadcnButton> & {
    loading?: boolean;
  }) {

  return (
    <ShadcnButton
      {...props}
      disabled={loading}
    >
      {loading ? (
        <span className="flex items-center gap-2">
          <Loader className="animate-spin size-4 mr-2" />
          Loading
          </span>
      ) : (
        props.children
      )}
    </ShadcnButton>
  )
}

export { Button }

