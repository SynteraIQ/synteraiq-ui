'use client';

import { Textarea } from "../../../../shadcn";
import { ReactElement, useEffect, useRef } from "react";

interface AutoResizeTextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
}

export const AutoResizeTextarea = (props: AutoResizeTextareaProps): ReactElement => {
  const { value, className, onChange, ...rest } = props;
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleResize = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  };

  // Resize on mount and when value changes
  useEffect(() => {
    handleResize();
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    // Call the original onChange handler if provided
    if (onChange) {
      onChange(e);
    }
    // Resize after the change
    setTimeout(handleResize, 0);
  };

  return (
    <Textarea
      ref={(el) => {
        textareaRef.current = el;
      }}
      value={value}
      onChange={handleChange}
      className={`resize-none overflow-hidden ${className ?? ""}`}
      rows={1}
      {...rest}
    />
  );
};

