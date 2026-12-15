import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-none text-[13px] font-medium tracking-[0.12em] uppercase transition-all duration-300 outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-gold text-obsidian hover:bg-[#d8bb7d] shadow-[0_0_0_1px_rgba(200,169,106,0.5),0_10px_40px_-12px_rgba(200,169,106,0.55)]",
        outline: "border border-gold/60 text-alabaster hover:bg-gold/10 hover:border-gold",
        ghost: "text-alabaster/80 hover:text-gold",
        glass: "border border-white/10 bg-white/[0.04] text-alabaster backdrop-blur-md hover:border-gold/60 hover:bg-gold/10",
      },
      size: {
        default: "h-12 px-7",
        sm: "h-9 px-4 text-[11px]",
        lg: "h-14 px-9",
        icon: "size-10",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export function Button({ className, variant, size, asChild = false, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  return <Comp className={cn(buttonVariants({ variant, size, className }))} {...props} />;
}

export { buttonVariants };
