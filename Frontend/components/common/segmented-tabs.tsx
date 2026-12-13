import type { ReactNode } from "react";

import { cn } from "../../lib/utils";

export interface SegmentedTabOption<T extends string> {
    value: T;
    label: string;
    description?: string;
    icon?: ReactNode;
    iconClassName?: string;
}

export type SegmentedTabsVariant = "pill" | "card";

export interface SegmentedTabsProps<T extends string> {
    options: readonly SegmentedTabOption<T>[];
    value: T;
    onChange: (value: T) => void;
    ariaLabel: string;
    variant?: SegmentedTabsVariant;
    disabled?: boolean;
    className?: string;
}

export function SegmentedTabs<T extends string>({
    options,
    value,
    onChange,
    ariaLabel,
    variant = "pill",
    disabled = false,
    className,
}: SegmentedTabsProps<T>) {
    if (variant === "card") {
        return (
            <div
                role="tablist"
                aria-label={ariaLabel}
                className={cn(
                    "grid grid-cols-1 gap-3 sm:grid-cols-3",
                    className
                )}
            >
                {options.map((option) => {
                    const isActive = option.value === value;
                    return (
                        <button
                            key={option.value}
                            type="button"
                            role="tab"
                            aria-selected={isActive}
                            disabled={disabled}
                            onClick={() => onChange(option.value)}
                            className={cn(
                                "flex min-w-0 items-start gap-3 rounded-xl border p-3.5 text-left transition-all",
                                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background",
                                "disabled:pointer-events-none disabled:opacity-50",
                                isActive
                                    ? "border-primary bg-primary/5 shadow-sm ring-1 ring-primary/20"
                                    : "border-border bg-card hover:border-primary/40 hover:bg-surface-subtle/60"
                            )}
                        >
                            {option.icon && (
                                <span
                                    className={cn(
                                        "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors",
                                        isActive
                                            ? "bg-primary/15 text-primary"
                                            : "bg-surface-subtle text-muted-foreground",
                                        option.iconClassName
                                    )}
                                >
                                    {option.icon}
                                </span>
                            )}
                            <span className="min-w-0 flex-1">
                                <span className="block truncate text-sm font-semibold text-foreground">
                                    {option.label}
                                </span>
                                {option.description && (
                                    <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                                        {option.description}
                                    </span>
                                )}
                            </span>
                        </button>
                    );
                })}
            </div>
        );
    }

    return (
        <div
            role="tablist"
            aria-label={ariaLabel}
            className={cn(
                "inline-flex items-center gap-1 rounded-lg bg-surface-subtle p-1",
                className
            )}
        >
            {options.map((option) => {
                const isActive = option.value === value;
                return (
                    <button
                        key={option.value}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        disabled={disabled}
                        onClick={() => onChange(option.value)}
                        className={cn(
                            "inline-flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-sm transition-all",
                            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background",
                            "disabled:pointer-events-none disabled:opacity-50",
                            isActive
                                ? "bg-card font-semibold text-foreground shadow-sm"
                                : "font-medium text-muted-foreground hover:text-foreground"
                        )}
                    >
                        {option.icon && (
                            <span
                                className={cn(
                                    "flex shrink-0 items-center",
                                    option.iconClassName
                                )}
                            >
                                {option.icon}
                            </span>
                        )}
                        <span className="truncate">{option.label}</span>
                    </button>
                );
            })}
        </div>
    );
}
