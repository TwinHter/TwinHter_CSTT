"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
    Loader2,
    Bug,
    CheckCircle,
    AlertTriangle,
    FileCode,
    Clock,
    Terminal,
    AlertCircle,
} from "lucide-react";
import { Button } from "../ui/button";
import {
    Card,
    CardHeader,
    CardTitle,
    CardContent,
} from "../ui/card";
import { Badge } from "../ui/badge";
import { CodeBlock, CodeTextarea, InlineAlert } from "../common";
import { useKbFixBug } from "../../hooks/useAiHelper";
import type { KbFixBugItem } from "../../lib/ai-types";

export default function KbFixBugSection() {
    const { t, i18n } = useTranslation();
    const [code, setCode] = useState<string>("");
    const { mutate, isPending, isError, data: result } = useKbFixBug();

    const handleAnalyze = () => {
        if (!code.trim() || isPending) return;
        mutate({ sourceCode: code });
    };

    const getStatusBadge = (status: string, errorCount?: number) => {
        switch (status.toLowerCase()) {
            case "success":
                return (
                    <Badge variant="success" className="gap-1.5 px-3 py-1">
                        <CheckCircle className="h-3.5 w-3.5" />
                        {t("ai.kbFixBug.noErrorsTitle")}
                    </Badge>
                );
            case "error":
                return (
                    <Badge
                        variant="destructiveSoft"
                        className="gap-1.5 px-3 py-1"
                    >
                        <AlertCircle className="h-3.5 w-3.5" />
                        {t("ai.kbFixBug.errorsFound", {
                            count: errorCount ?? 0,
                        })}
                    </Badge>
                );
            case "failed":
            case "systemfailed":
                return (
                    <Badge variant="warning" className="gap-1.5 px-3 py-1">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        {t("errors.network.serverError")}
                    </Badge>
                );
            default:
                return (
                    <Badge variant="neutral" className="gap-1.5 px-3 py-1">
                        <Terminal className="h-3.5 w-3.5" />
                        {status}
                    </Badge>
                );
        }
    };

    return (
        <div className="flex flex-1 flex-col gap-5">
            {/* Input Area */}
            <Card>
                <CardHeader className="flex flex-col gap-3 pb-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-2.5">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-info/15 text-info">
                            <FileCode className="h-4 w-4" />
                        </div>
                        <CardTitle className="text-base font-bold tracking-tight text-foreground">
                            {t("ai.kbFixBug.codeLabel")}
                        </CardTitle>
                    </div>
                    <Button
                        type="button"
                        variant="brand"
                        onClick={handleAnalyze}
                        disabled={isPending || !code.trim()}
                    >
                        {isPending ? (
                            <>
                                <Loader2 className="h-4 w-4 animate-spin" />
                                {t("ai.kbFixBug.analyzing")}
                            </>
                        ) : (
                            <>
                                <Bug className="h-4 w-4" />
                                {t("ai.kbFixBug.analyze")}
                            </>
                        )}
                    </Button>
                </CardHeader>

                <CardContent>
                    <div className="relative">
                        <CodeTextarea
                            aria-label={t("ai.kbFixBug.codeLabel")}
                            className="h-56 resize-y"
                            value={code}
                            onChange={(e) => setCode(e.target.value)}
                            placeholder={t("ai.kbFixBug.codePlaceholder")}
                        />
                        <div className="mt-2 flex justify-end text-xs font-medium text-muted-foreground">
                            {code.length}
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Request Error State */}
            {isError && (
                <InlineAlert
                    variant="destructive"
                    title={t("ai.kbFixBug.errorBanner")}
                    message={t("errors.network.serverError")}
                    actionLabel={t("common.retry")}
                    onAction={handleAnalyze}
                />
            )}

            {/* Results Area */}
            {result && !isError && (
                <div className="flex flex-1 flex-col gap-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-lg font-bold tracking-tight text-foreground">
                            {t("ai.kbFixBug.resultTitle")}
                        </h3>
                        {getStatusBadge(
                            result.status,
                            result.analysisResult?.length,
                        )}
                    </div>

                    {/* Case 1: Success */}
                    {result.status.toLowerCase() === "success" && (
                        <Card className="border-success/30 bg-success/10 p-6 text-center">
                            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-success/15 text-success">
                                <CheckCircle className="h-7 w-7" />
                            </div>
                            <h4 className="text-base font-bold text-success">
                                {t("ai.kbFixBug.noErrorsTitle")}
                            </h4>
                            <p className="mt-1 text-sm text-muted-foreground">
                                {t("ai.kbFixBug.noErrorsDesc")}
                            </p>
                        </Card>
                    )}

                    {/* Case 2: Error list */}
                    {result.status.toLowerCase() === "error" &&
                        result.analysisResult && (
                            <div className="grid gap-3">
                                {result.analysisResult.map((err, idx) => (
                                    <ErrorCard key={idx} error={err} />
                                ))}
                            </div>
                        )}

                    {/* Case 3: Failed / Raw Log */}
                    {(result.status.toLowerCase() === "failed" ||
                        result.status.toLowerCase() === "systemfailed" ||
                        (!result.analysisResult &&
                            result.status.toLowerCase() !== "success")) && (
                        <Card className="p-4">
                            <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                                <Terminal className="h-4 w-4" />
                                {t("ai.kbFixBug.resultTitle")}
                            </div>
                            <CodeBlock
                                code={result.raw_log || t("common.noResults")}
                                copyable
                                preClassName="whitespace-pre-wrap text-xs sm:text-xs"
                            />
                        </Card>
                    )}

                    {/* Metadata Footer */}
                    <div className="flex items-center justify-end gap-3 border-t border-border pt-2 text-xs font-medium text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" />
                            {result.processingTimeMs
                                ? t("ai.llm.timeMs", {
                                      ms: result.processingTimeMs.toFixed(2),
                                  })
                                : t("common.unknown")}
                        </span>
                        <span>•</span>
                        <span>
                            {new Date(result.createdAt).toLocaleString(
                                i18n.language === "vi" ? "vi-VN" : "en-US",
                            )}
                        </span>
                    </div>
                </div>
            )}
        </div>
    );
}

function ErrorCard({ error }: { error: KbFixBugItem }) {
    const { t } = useTranslation();
    const isError = error.level?.toLowerCase().includes("error");

    return (
        <Card
            className={`border-l-4 p-4 transition-shadow hover:shadow-md ${
                isError ? "border-l-destructive" : "border-l-warning"
            }`}
        >
            {/* Header: Line & Level */}
            <div className="mb-2 flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                    <span
                        className={`flex h-6 w-6 items-center justify-center rounded-md text-xs font-bold ${
                            isError
                                ? "bg-destructive/10 text-destructive"
                                : "bg-warning/15 text-warning"
                        }`}
                    >
                        {error.line ?? "?"}
                    </span>
                    <span className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                        {t("ai.kbFixBug.lineLabel", {
                            line: error.line ?? t("common.unknown"),
                        })}
                    </span>
                </div>
                {error.level && (
                    <Badge
                        variant={isError ? "destructiveSoft" : "warning"}
                        className="font-mono uppercase"
                    >
                        {error.level}
                    </Badge>
                )}
            </div>

            {/* Error Message */}
            <p className="mb-3 text-sm font-semibold text-foreground">
                {error.message}
            </p>

            {/* Fix Suggestion */}
            {error.fix && (
                <div className="overflow-hidden rounded-lg border border-info/30 bg-info/10">
                    <div className="flex items-center gap-1.5 border-b border-info/20 px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-info">
                        <CheckCircle className="h-3.5 w-3.5" />
                        {t("ai.kbFixBug.suggestionLabel")}
                    </div>
                    <div className="bg-card/80 p-3 font-mono text-sm text-foreground">
                        {error.fix}
                    </div>
                </div>
            )}

            {/* Raw Compiler Output */}
            {error.raw && (
                <details className="group mt-3">
                    <summary className="flex w-fit cursor-pointer select-none items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground">
                        <span className="transition-transform group-open:rotate-90">
                            ▶
                        </span>
                        {t("common.viewDetails")}
                    </summary>
                    <CodeBlock
                        code={error.raw}
                        copyable
                        className="mt-2"
                        preClassName="p-3 text-xs sm:text-xs"
                    />
                </details>
            )}
        </Card>
    );
}
