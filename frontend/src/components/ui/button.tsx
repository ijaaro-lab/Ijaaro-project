import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-lg text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary:
          "bg-brand-power text-white shadow-[0_10px_24px_-12px_rgba(253,137,1,0.75)] hover:-translate-y-0.5 hover:bg-[#e67900]",
        secondary:
          "bg-brand-teal text-white hover:bg-[#03332e] dark:bg-brand-lime dark:text-[#022420] dark:hover:bg-[#19a891]",
        outline:
          "border border-brand-teal/25 bg-card text-brand-teal hover:-translate-y-0.5 hover:border-brand-teal dark:border-white/15 dark:bg-white/5 dark:text-foreground dark:hover:border-brand-lime/60",
        ghost:
          "text-foreground hover:bg-muted dark:text-[#e8eef6] dark:hover:bg-white/5",
        destructive:
          "bg-destructive text-white hover:bg-red-700 dark:bg-red-600 dark:hover:bg-red-500",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8 px-3 text-xs",
        lg: "h-11 px-6",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  },
);

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants>;

export function Button({ className, variant, size, ...props }: ButtonProps) {
  return (
    <button className={cn(buttonVariants({ variant, size }), className)} {...props} />
  );
}
