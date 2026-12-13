import * as React from "react";

import { cn } from "../../lib/utils";

export type NativeSelectProps = React.SelectHTMLAttributes<HTMLSelectElement>;

export const NativeSelect = React.forwardRef<
    HTMLSelectElement,
    NativeSelectProps
>(({ className, ...props }, ref) => {
    return (
        <select
            ref={ref}
            className={cn(
                "h-9 w-full rounded-lg border border-input bg-background px-3 py-1.5 text-sm text-foreground transition-colors",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background",
                "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
                "aria-[invalid=true]:border-destructive aria-[invalid=true]:ring-destructive/30",
                className
            )}
            {...props}
        />
    );
});
NativeSelect.displayName = "NativeSelect";
