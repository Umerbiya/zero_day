import * as React from "react";
import { cn } from "@/lib/utils";

export function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      className={cn(
        "h-12 w-full rounded-none border border-white/10 bg-white/[0.03] px-4 text-[15px] text-alabaster placeholder:text-slate/70 outline-none transition-colors focus:border-gold focus:bg-white/[0.05] aria-[invalid=true]:border-red-400/70",
        className,
      )}
      {...props}
    />
  );
}

export function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      className={cn(
        "min-h-24 w-full resize-y rounded-none border border-white/10 bg-white/[0.03] px-4 py-3 text-[15px] text-alabaster placeholder:text-slate/70 outline-none transition-colors focus:border-gold focus:bg-white/[0.05]",
        className,
      )}
      {...props}
    />
  );
}

export function Select({ className, children, ...props }: React.ComponentProps<"select">) {
  return (
    <select
      className={cn(
        "h-12 w-full appearance-none rounded-none border border-white/10 bg-[#101216] bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2212%22 height=%228%22 viewBox=%220 0 12 8%22><path d=%22M1 1l5 5 5-5%22 fill=%22none%22 stroke=%22%23C8A96A%22 stroke-width=%221.5%22/></svg>')] bg-[length:12px_8px] bg-[right_1rem_center] bg-no-repeat px-4 pr-10 text-[15px] text-alabaster outline-none transition-colors focus:border-gold aria-[invalid=true]:border-red-400/70",
        className,
      )}
      {...props}
    >
      {children}
    </select>
  );
}
