import type { ReactNode } from "react";

import { cn } from "../../lib/utils";
import { Label } from "../ui/label";

export interface FormFieldProps {
    htmlFor?: string;
    label: string;
    required?: boolean;
    hint?: string;
    error?: string;
    children: ReactNode;
    className?: string;
}

export function FormField({
    htmlFor,
    label,
    required = false,
    hint,
    error,
    children,
    className,
}: FormFieldProps) {
    return (
        <div className={cn("space-y-1.5", className)}>
            <Label htmlFor={htmlFor} className="gap-1 text-foreground">
                <span>{label}</span>
                {required && (
                    <span className="text-destructive" aria-hidden="true">
                        *
                    </span>
                )}
            </Label>
            {children}
            {error ? (
                <p role="alert" className="text-xs font-medium text-destructive">
                    {error}
                </p>
            ) : (
                hint && (
                    <p className="text-xs text-muted-foreground">{hint}</p>
                )
            )}
        </div>
    );
}
