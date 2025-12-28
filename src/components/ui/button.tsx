import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold ring-offset-background transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neon-green/50 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 relative overflow-hidden group",
  {
    variants: {
      variant: {
        default:
          "bg-gradient-to-r from-primary to-primary-glow text-primary-foreground shadow-button hover:shadow-glow-intense hover:-translate-y-0.5 border border-primary/30",
        destructive:
          "bg-destructive text-destructive-foreground shadow-md hover:bg-destructive/90 hover:shadow-lg",
        outline:
          "border border-border/50 bg-background-elevated/50 backdrop-blur-sm hover:bg-muted/50 hover:border-neon-green/30 hover:shadow-[0_0_20px_hsl(var(--neon-green)/0.15)]",
        secondary:
          "bg-gradient-to-r from-secondary to-secondary-glow text-white shadow-md hover:shadow-[0_0_30px_hsl(var(--secondary)/0.4)] hover:-translate-y-0.5 border border-secondary/30",
        ghost: 
          "hover:bg-muted/50 hover:text-foreground",
        link: 
          "text-primary underline-offset-4 hover:underline hover:text-primary-glow",
        "neon-glow":
          "bg-gradient-to-r from-neon-green via-neon-cyan to-neon-green bg-[length:200%_100%] text-background font-bold shadow-[0_0_30px_hsl(var(--neon-green)/0.5)] hover:shadow-[0_0_50px_hsl(var(--neon-green)/0.7),0_0_80px_hsl(var(--neon-cyan)/0.4)] hover:-translate-y-1 animate-shimmer border border-neon-green/50 before:absolute before:inset-0 before:bg-gradient-to-r before:from-transparent before:via-white/20 before:to-transparent before:translate-x-[-200%] hover:before:translate-x-[200%] before:transition-transform before:duration-700",
        "rtx-primary":
          "bg-gradient-to-r from-neon-green to-neon-cyan text-background font-bold shadow-button hover:shadow-glow-intense hover:-translate-y-1 border border-neon-green/40",
        "rtx-secondary":
          "bg-gradient-to-r from-rtx-purple to-neon-magenta text-white font-bold shadow-[0_0_20px_hsl(var(--rtx-purple)/0.4)] hover:shadow-[0_0_40px_hsl(var(--rtx-purple)/0.6)] hover:-translate-y-1 border border-rtx-purple/40",
        "glass":
          "glass-strong text-foreground hover:border-neon-green/40 hover:shadow-[0_0_25px_hsl(var(--neon-green)/0.2)]",
        "glass-premium":
          "glass-rtx text-foreground hover:border-neon-green/50 hover:shadow-[0_0_40px_hsl(var(--neon-green)/0.25)] hover:-translate-y-1",
        "premium":
          "bg-gradient-to-r from-gold via-gold-glow to-gold text-background font-bold shadow-[0_0_20px_hsl(var(--gold)/0.4)] hover:shadow-[0_0_40px_hsl(var(--gold)/0.6)] hover:-translate-y-1 border border-gold/40",
      },
      size: {
        default: "h-11 px-6 py-2",
        sm: "h-9 rounded-lg px-4 text-xs",
        lg: "h-14 rounded-xl px-10 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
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
