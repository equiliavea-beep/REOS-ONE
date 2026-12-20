"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  onCheckedChange?: (checked: boolean) => void;
}

const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, label, onCheckedChange, ...props }, ref) => {
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const checked = e.target.checked;
      props.onChange?.(e);
      onCheckedChange?.(checked);
    };

    return (
      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          className={cn(
            "h-4 w-4 rounded-[4px] border border-obsidian/30 bg-white",
            "checked:bg-walnut-shell checked:border-walnut-shell",
            "checked:after:content-[''] checked:after:block checked:after:w-4 checked:after:h-4",
            "focus:outline-none focus:ring-2 focus:ring-amber-glow focus:ring-offset-2",
            "disabled:cursor-not-allowed disabled:opacity-50",
            "transition-colors duration-200",
            className
          )}
          ref={ref}
          onChange={handleChange}
          {...props}
        />
        {label && (
          <label className="text-sm text-obsidian/70 cursor-pointer select-none">
            {label}
          </label>
        )}
      </div>
    );
  }
);
Checkbox.displayName = "Checkbox";

export { Checkbox };