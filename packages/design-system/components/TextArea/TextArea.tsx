import * as React from "react"
import { Textarea } from "@synteraiq/ui-kit"

export const TextArea = ({
  children,
  ...props
}: { children: React.ReactNode } & React.ComponentProps<"textarea">) => {
  return <Textarea {...props}>{children}</Textarea>;
};