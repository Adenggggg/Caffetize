import * as React from "react";
import { cn } from "~/lib/utils";

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => (
    <input
      type={type}
      ref={ref}
      className={cn(
        "flex h-11 w-full rounded-full border border-input bg-white px-4 py-2 text-sm text-ink transition-colors placeholder:text-taupe/80 hover:border-caramel/50 focus-visible:outline-none focus-visible:border-caramel focus-visible:ring-4 focus-visible:ring-caramel/15 disabled:cursor-not-allowed disabled:opacity-50 aria-[invalid=true]:border-red-600 aria-[invalid=true]:ring-red-600/15",
        className
      )}
      {...props}
    />
  )
);
Input.displayName = "Input";

export { Input };
