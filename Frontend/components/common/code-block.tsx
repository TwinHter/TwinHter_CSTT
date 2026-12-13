import * as React from "react";
import { Check, Copy } from "lucide-react";
import { useTranslation } from "react-i18next";

import { cn } from "../../lib/utils";

export interface CodeBlockProps {
    code: string;
    title?: string;
    copyable?: boolean;
    className?: string;
    preClassName?: string;
}

export function CodeBlock({
    code,
    title,
    copyable = true,
    className,
    preClassName,
}: CodeBlockProps) {
    const { t } = useTranslation();
    const [copied, setCopied] = React.useState(false);
    const timeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

    React.useEffect(() => {
        return () => {
            if (timeoutRef.current !== null) {
                clearTimeout(timeoutRef.current);
            }
        };
    }, []);

    const handleCopy = async () => {
        if (!navigator.clipboard) return;
        try {
            await navigator.clipboard.writeText(code);
            setCopied(true);
            if (timeoutRef.current !== null) {
                clearTimeout(timeoutRef.current);
            }
            timeoutRef.current = setTimeout(() => {
                setCopied(false);
            }, 2000);
        } catch {
            setCopied(false);
        }
    };

    const showHeader = Boolean(title) || copyable;

    return (
        <div
            className={cn(
                "overflow-hidden rounded-xl border border-code-border bg-code text-code-foreground",
                className
            )}
        >
            {showHeader && (
                <div className="flex items-center justify-between gap-2 border-b border-code-border px-3.5 py-2">
                    <span className="truncate font-mono text-xs font-medium text-code-muted">
                        {title ?? ""}
                    </span>
                    {copyable && (
                        <button
                            type="button"
                            onClick={handleCopy}
                            aria-label={
                                copied
                                    ? t("common.copiedCode")
                                    : t("common.copyCode")
                            }
                            className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-code-border bg-code px-2.5 py-1 text-xs font-medium text-code-muted transition-colors hover:border-code-muted/50 hover:text-code-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            {copied ? (
                                <>
                                    <Check className="h-3.5 w-3.5 text-success" />
                                    <span>{t("common.copied")}</span>
                                </>
                            ) : (
                                <>
                                    <Copy className="h-3.5 w-3.5" />
                                    <span>{t("common.copy")}</span>
                                </>
                            )}
                        </button>
                    )}
                </div>
            )}
            <pre
                className={cn(
                    "overflow-x-auto p-4 font-mono text-xs leading-relaxed text-code-foreground sm:text-sm",
                    preClassName
                )}
            >
                <code>{code}</code>
            </pre>
        </div>
    );
}

export type CodeTextareaProps =
    React.TextareaHTMLAttributes<HTMLTextAreaElement>;

export const CodeTextarea = React.forwardRef<
    HTMLTextAreaElement,
    CodeTextareaProps
>(({ className, spellCheck = false, ...props }, ref) => {
    return (
        <textarea
            ref={ref}
            spellCheck={spellCheck}
            className={cn(
                "w-full rounded-xl border border-code-border bg-code px-3.5 py-3 font-mono text-sm leading-relaxed text-code-foreground placeholder:text-code-muted transition-colors",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background",
                "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
                className
            )}
            {...props}
        />
    );
});
CodeTextarea.displayName = "CodeTextarea";
