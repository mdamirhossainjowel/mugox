import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-px active:translate-y-0 disabled:pointer-events-none disabled:opacity-50 disabled:hover:translate-y-0 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg]:size-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas",
  {
    variants: {
      variant: {
        default:
          "bg-accent text-accent-ink shadow-ambient hover:brightness-110 hover:shadow-[0_0_0_1px_color-mix(in_oklab,var(--color-accent)_50%,transparent),0_8px_24px_-6px_color-mix(in_oklab,var(--color-accent)_55%,transparent)] active:brightness-95",
        outline: "border border-border-strong bg-transparent text-ink hover:bg-surface hover:border-accent/40",
        ghost: "bg-transparent text-ink hover:bg-surface",
        glass: "glass-panel text-ink hover:border-border-strong",
        link: "bg-transparent text-accent underline-offset-4 hover:underline p-0 h-auto hover:translate-y-0",
      },
      size: {
        sm: "h-9 px-3 text-sm",
        default: "h-11 px-5",
        lg: "h-13 px-7 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
