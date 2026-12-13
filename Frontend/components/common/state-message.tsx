import type { ReactNode } from "react";
import { AlertCircle, Inbox, Loader2 } from "lucide-react";

import { cn } from "../../lib/utils";
import { Button } from "../ui/button";

export type StateMessageVariant = "loading" | "empty" | "error";

export interface StateMessageProps {
    variant: StateMessageVariant;
    title: string;
    description?: string;
    icon?: ReactNode;
    actionLabel?: string;
    onAction?: () => void;
    compact?: boolean;
    className?: string;
}

const VARIANT_STYLES: Record<StateMessageVariant, string> = {
    loading: "bg-primary/10 text-primary",
    empty: "bg-surface-subtle text-muted-foreground",
    error: "bg-destructive/10 text-destructive",
};

function getDefaultIcon(variant: StateMessageVariant): ReactNode {
    switch (variant) {
        case "loading":
            return <Loader2 className="h-6 w-6 animate-spin" />;
        case "error":
            return <AlertCircle className="h-6 w-6" />;
        case "empty":
            return <Inbox className="h-6 w-6" />;
    }
}

export function StateMessage({
    variant,
    title,
    description,
    icon,
    actionLabel,
    onAction,
    compact = false,
    className,
}: StateMessageProps) {
    return (
        <div
            role={variant === "error" ? "alert" : "status"}
            className={cn(
                "flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card/60 text-center",
                compact ? "px-4 py-6" : "px-6 py-12",
                className
            )}
        >
            <div
                className={cn(
                    "mb-3 flex h-12 w-12 items-center justify-center rounded-full",
                    VARIANT_STYLES[variant]
                )}
            >
                {icon ?? getDefaultIcon(variant)}
            </div>
            <h3 className="text-base font-semibold text-foreground">{title}</h3>
            {description && (
                <p className="mt-1 max-w-md text-sm text-muted-foreground">
                    {description}
                </p>
            )}
            {actionLabel && onAction && (
                <Button
                    type="button"
                    variant={variant === "error" ? "outline" : "default"}
                    size="sm"
                    onClick={onAction}
                    className="mt-4"
                >
                    {actionLabel}
                </Button>
            )}
        </div>
    );
}
