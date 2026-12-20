"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: boolean;
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, error, ...props }, ref) => {
    return (
      <textarea
        className={cn(
          "flex min-h-[80px] w-full rounded-[8px] border border-obsidian/20 bg-white px-3 py-2 text-sm text-walnut-shell placeholder:text-obsidian/40",
          "focus:outline-none focus:ring-2 focus:ring-amber-glow focus:border-transparent",
          "disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-obsidian/5",
          "transition-colors duration-200",
          error && "border-obsidian/50 focus:ring-obsidian/50",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Textarea.displayName = "Textarea";

export { Textarea };