import * as React from "react";

import { cn } from "../../lib/utils";
import { Input } from "../ui/input";

export interface IconInputProps extends React.ComponentProps<"input"> {
    leftIcon?: React.ReactNode;
    rightElement?: React.ReactNode;
    containerClassName?: string;
}

export const IconInput = React.forwardRef<HTMLInputElement, IconInputProps>(
    (
        { leftIcon, rightElement, containerClassName, className, ...props },
        ref
    ) => {
        return (
            <div
                className={cn("relative flex items-center", containerClassName)}
            >
                {leftIcon && (
                    <span className="pointer-events-none absolute left-3 flex items-center text-muted-foreground">
                        {leftIcon}
                    </span>
                )}
                <Input
                    ref={ref}
                    className={cn(
                        leftIcon && "pl-9",
                        rightElement && "pr-9",
                        className
                    )}
                    {...props}
                />
                {rightElement && (
                    <span className="absolute right-2.5 flex items-center">
                        {rightElement}
                    </span>
                )}
            </div>
        );
    }
);
IconInput.displayName = "IconInput";
