import * as React from "react";
import { cn } from "@/lib/cn";

const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "flex min-h-24 w-full rounded-xl border border-neutral-line bg-neutral-white px-3.5 py-2.5 text-sm text-neutral-ink placeholder:text-neutral-muted/70",
      "transition-colors focus-visible:border-green-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-forest/25",
      "disabled:cursor-not-allowed disabled:opacity-60",
      className,
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";

export { Textarea };
