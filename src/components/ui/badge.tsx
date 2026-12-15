import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-pill px-2.5 py-1 font-display text-xs font-semibold",
  {
    variants: {
      variant: {
        default: "bg-brand-sand text-brand-espresso",
        camel: "bg-brand-camel/40 text-brand-espresso",
        olive: "bg-green-sage/50 text-green-forest",
        premium: "bg-brand-espresso text-neutral-white",
        outline: "border border-neutral-line bg-transparent text-neutral-muted",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
