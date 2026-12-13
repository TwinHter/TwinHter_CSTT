import type { ReactNode } from "react";

import { cn } from "../../lib/utils";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from "../ui/dialog";

export type AppDialogSize = "sm" | "md" | "lg" | "2xl" | "4xl";

export interface AppDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title: ReactNode;
    description?: ReactNode;
    icon?: ReactNode;
    headerAction?: ReactNode;
    footer?: ReactNode;
    size?: AppDialogSize;
    bodyClassName?: string;
    children: ReactNode;
}

const SIZE_CLASSES: Record<AppDialogSize, string> = {
    sm: "sm:max-w-sm",
    md: "sm:max-w-md",
    lg: "sm:max-w-lg",
    "2xl": "sm:max-w-2xl",
    "4xl": "sm:max-w-4xl",
};

export function AppDialog({
    open,
    onOpenChange,
    title,
    description,
    icon,
    headerAction,
    footer,
    size = "md",
    bodyClassName,
    children,
}: AppDialogProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent
                {...(!description ? { "aria-describedby": undefined } : {})}
                className={cn(
                    "flex max-h-[88vh] flex-col gap-0 overflow-hidden p-0",
                    SIZE_CLASSES[size]
                )}
            >
                <div className="flex shrink-0 items-start justify-between gap-3 border-b border-border bg-card px-6 py-4 pr-12">
                    <div className="flex min-w-0 items-start gap-3">
                        {icon && (
                            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                {icon}
                            </div>
                        )}
                        <div className="min-w-0">
                            <DialogTitle className="truncate text-lg font-bold tracking-tight text-foreground">
                                {title}
                            </DialogTitle>
                            {description && (
                                <DialogDescription className="mt-1 text-sm text-muted-foreground">
                                    {description}
                                </DialogDescription>
                            )}
                        </div>
                    </div>
                    {headerAction && (
                        <div className="shrink-0">{headerAction}</div>
                    )}
                </div>

                <div
                    className={cn(
                        "flex-1 overflow-y-auto px-6 py-4",
                        bodyClassName
                    )}
                >
                    {children}
                </div>

                {footer && (
                    <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-border bg-surface-subtle/60 px-6 py-3.5 sm:flex-row sm:items-center sm:justify-end">
                        {footer}
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}
