import * as React from "react";
import { cn } from "@/lib/cn";

const Label = React.forwardRef<HTMLLabelElement, React.LabelHTMLAttributes<HTMLLabelElement>>(
  ({ className, ...props }, ref) => (
    <label
      ref={ref}
      className={cn(
        "mb-1.5 block font-display text-sm font-medium text-brand-espresso",
        className,
      )}
      {...props}
    />
  ),
);
Label.displayName = "Label";

export { Label };
