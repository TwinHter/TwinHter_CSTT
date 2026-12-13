import { useTranslation } from "react-i18next";

import { cn } from "../../lib/utils";

export type ProgressBarVariant = "primary" | "success";
export type ProgressBarSize = "sm" | "md";

export interface ProgressBarProps {
    value: number;
    label?: string;
    meta?: string;
    showPercent?: boolean;
    variant?: ProgressBarVariant;
    size?: ProgressBarSize;
    className?: string;
}

const SIZE_CLASSES: Record<ProgressBarSize, string> = {
    sm: "h-1.5",
    md: "h-2.5",
};

const VARIANT_CLASSES: Record<ProgressBarVariant, string> = {
    primary: "bg-primary",
    success: "bg-success",
};

export function ProgressBar({
    value,
    label,
    meta,
    showPercent = false,
    variant = "primary",
    size = "md",
    className,
}: ProgressBarProps) {
    const { t } = useTranslation();
    const clamped = Number.isFinite(value)
        ? Math.min(100, Math.max(0, value))
        : 0;
    const rounded = Math.round(clamped);
    const hasHeader = Boolean(label) || Boolean(meta) || showPercent;

    return (
        <div className={cn("w-full space-y-1.5", className)}>
            {hasHeader && (
                <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="truncate font-medium text-foreground">
                        {label ?? ""}
                    </span>
                    <div className="flex shrink-0 items-center gap-2">
                        {meta && (
                            <span className="text-muted-foreground">
                                {meta}
                            </span>
                        )}
                        {showPercent && (
                            <span className="font-semibold tabular-nums text-foreground">
                                {rounded}%
                            </span>
                        )}
                    </div>
                </div>
            )}
            <div
                role="progressbar"
                aria-valuenow={rounded}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={label ?? t("common.progress")}
                className={cn(
                    "w-full overflow-hidden rounded-full bg-surface-subtle",
                    SIZE_CLASSES[size]
                )}
            >
                <div
                    className={cn(
                        "h-full rounded-full transition-all duration-300 ease-out",
                        VARIANT_CLASSES[variant]
                    )}
                    style={{ width: `${clamped}%` }}
                />
            </div>
        </div>
    );
}
