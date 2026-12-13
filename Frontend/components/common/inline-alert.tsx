import {
    AlertCircle,
    AlertTriangle,
    CheckCircle2,
    Info,
    X,
} from "lucide-react";
import { useTranslation } from "react-i18next";

import { cn } from "../../lib/utils";
import { Button } from "../ui/button";

export type InlineAlertVariant = "destructive" | "warning" | "info" | "success";

export interface InlineAlertProps {
    variant?: InlineAlertVariant;
    title?: string;
    message: string;
    actionLabel?: string;
    onAction?: () => void;
    onDismiss?: () => void;
    className?: string;
}

const VARIANT_STYLES: Record<
    InlineAlertVariant,
    { container: string; icon: string; title: string }
> = {
    destructive: {
        container: "border-destructive/30 bg-destructive/10",
        icon: "text-destructive",
        title: "text-destructive",
    },
    warning: {
        container: "border-warning/30 bg-warning/10",
        icon: "text-warning",
        title: "text-warning",
    },
    info: {
        container: "border-info/30 bg-info/10",
        icon: "text-info",
        title: "text-info",
    },
    success: {
        container: "border-success/30 bg-success/10",
        icon: "text-success",
        title: "text-success",
    },
};

function renderVariantIcon(variant: InlineAlertVariant) {
    const className = "h-4 w-4 shrink-0";
    switch (variant) {
        case "destructive":
            return <AlertCircle className={className} />;
        case "warning":
            return <AlertTriangle className={className} />;
        case "info":
            return <Info className={className} />;
        case "success":
            return <CheckCircle2 className={className} />;
    }
}

export function InlineAlert({
    variant = "destructive",
    title,
    message,
    actionLabel,
    onAction,
    onDismiss,
    className,
}: InlineAlertProps) {
    const { t } = useTranslation();
    const styles = VARIANT_STYLES[variant];

    return (
        <div
            role="alert"
            className={cn(
                "flex items-start gap-3 rounded-xl border px-4 py-3 text-sm",
                styles.container,
                className
            )}
        >
            <span className={cn("mt-0.5 shrink-0", styles.icon)} aria-hidden="true">
                {renderVariantIcon(variant)}
            </span>

            <div className="min-w-0 flex-1">
                {title && (
                    <p className={cn("font-semibold leading-snug", styles.title)}>
                        {title}
                    </p>
                )}
                <p
                    className={cn(
                        "break-words leading-relaxed text-foreground/90",
                        title && "mt-0.5"
                    )}
                >
                    {message}
                </p>
                {actionLabel && onAction && (
                    <div className="mt-2.5">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={onAction}
                        >
                            {actionLabel}
                        </Button>
                    </div>
                )}
            </div>

            {onDismiss && (
                <button
                    type="button"
                    onClick={onDismiss}
                    aria-label={t("common.dismissAlert")}
                    title={t("common.dismissAlert")}
                    className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-background/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                    <X className="h-4 w-4" />
                </button>
            )}
        </div>
    );
}
