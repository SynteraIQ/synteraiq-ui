import * as React from "react"
import { Textarea as ExternalTextarea } from "@/components/ui/textarea"


export const TextareaComponent = ({
  children,
  ...props
}: { children: React.ReactNode } & React.ComponentProps<"textarea">) => {
  return <ExternalTextarea {...props}>{children}</ExternalTextarea>;
};
