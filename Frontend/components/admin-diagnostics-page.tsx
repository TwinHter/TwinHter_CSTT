import { useCallback, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
    Activity,
    AlertTriangle,
    Bug,
    Check,
    Clock,
    Copy,
    Cpu,
    Flame,
    Loader2,
    Server,
    ShieldAlert,
    Shuffle,
    Trash2,
    Zap,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../contexts/auth-context";
import {
    triggerBackendError,
    triggerPythonError,
    triggerSlowRequest,
    type DiagnosticLogEntry,
} from "../lib/diagnostics-api";
import { cn } from "../lib/utils";
import { InlineAlert, PageContainer, PageHeader, StateMessage } from "./common";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "./ui/card";

const MAX_LOG_ENTRIES = 50;
const SLOW_DELAY_MS = 1500;

const BACKEND_STATUS_CODES = [
    400, 401, 403, 404, 409, 422, 429, 500, 502, 503,
] as const;

const PYTHON_STATUS_CODES = [
    400, 403, 404, 422, 429, 500, 502, 503,
] as const;

type StatusBadgeVariant = "success" | "warning" | "destructiveSoft";
type ServiceBadgeVariant = "info" | "secondary";

function getStatusBadgeVariant(statusCode: number): StatusBadgeVariant {
    if (statusCode >= 200 && statusCode < 300) {
        return "success";
    }
    if (statusCode >= 400 && statusCode < 500) {
        return "warning";
    }
    return "destructiveSoft";
}

function getServiceBadgeVariant(service: string): ServiceBadgeVariant {
    return service === "backend-api" ? "info" : "secondary";
}

function formatLogTime(isoTimestamp: string, locale: string): string {
    const date = new Date(isoTimestamp);
    if (Number.isNaN(date.getTime())) {
        return isoTimestamp;
    }
    return new Intl.DateTimeFormat(locale, {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
    }).format(date);
}

export default function AdminDiagnosticsPage() {
    const { t, i18n } = useTranslation();
    const { user } = useAuth();
    const [logs, setLogs] = useState<DiagnosticLogEntry[]>([]);
    const [pendingKeys, setPendingKeys] = useState<Set<string>>(
        () => new Set()
    );
    const [isBurstRunning, setIsBurstRunning] = useState(false);
    const [copiedId, setCopiedId] = useState<string | null>(null);

    const isAdmin = user?.role === "Admin";

    const appendLog = useCallback((entry: DiagnosticLogEntry) => {
        setLogs((prev) => [entry, ...prev].slice(0, MAX_LOG_ENTRIES));
    }, []);

    const runAction = useCallback(
        async (actionKey: string, task: () => Promise<DiagnosticLogEntry>) => {
            setPendingKeys((prev) => {
                const next = new Set(prev);
                next.add(actionKey);
                return next;
            });

            try {
                const entry = await task();
                appendLog(entry);
            } finally {
                setPendingKeys((prev) => {
                    const next = new Set(prev);
                    next.delete(actionKey);
                    return next;
                });
            }
        },
        [appendLog]
    );

    const handleBurstTest = useCallback(async () => {
        if (isBurstRunning) return;
        setIsBurstRunning(true);

        const burstTasks: Array<() => Promise<DiagnosticLogEntry>> = [
            () => triggerBackendError({ mode: "random_4xx" }),
            () => triggerBackendError({ mode: "random_5xx" }),
            () => triggerPythonError({ mode: "random_4xx" }),
            () => triggerPythonError({ mode: "random_5xx" }),
            () => triggerBackendError({ mode: "random_any" }),
        ];

        try {
            await Promise.all(
                burstTasks.map((task) => task().then(appendLog))
            );
        } finally {
            setIsBurstRunning(false);
        }
    }, [appendLog, isBurstRunning]);

    const handleClearLogs = useCallback(() => {
        setLogs([]);
    }, []);

    const handleCopyTraceId = useCallback(
        async (entryId: string, traceId: string) => {
            if (!traceId) return;

            try {
                await navigator.clipboard.writeText(traceId);
                setCopiedId(entryId);
                toast.success(t("diagnostics.traceCopied", { traceId }));
                window.setTimeout(() => {
                    setCopiedId((current) =>
                        current === entryId ? null : current
                    );
                }, 1500);
            } catch {
                toast.error(t("diagnostics.copyFailed"));
            }
        },
        [t]
    );

    const stats = useMemo(() => {
        let count2xx = 0;
        let count4xx = 0;
        let count5xx = 0;

        for (const entry of logs) {
            if (entry.statusCode >= 200 && entry.statusCode < 300) {
                count2xx += 1;
            } else if (entry.statusCode >= 400 && entry.statusCode < 500) {
                count4xx += 1;
            } else {
                count5xx += 1;
            }
        }

        return {
            total: logs.length,
            count2xx,
            count4xx,
            count5xx,
        };
    }, [logs]);

    if (!isAdmin) {
        return (
            <PageContainer>
                <StateMessage
                    variant="error"
                    title={t("diagnostics.forbiddenTitle")}
                    description={t("diagnostics.forbiddenDesc")}
                />
            </PageContainer>
        );
    }

    const isActionDisabled = (key: string) =>
        isBurstRunning || pendingKeys.has(key);

    const renderActionIcon = (
        key: string,
        IconComponent: typeof AlertTriangle
    ) =>
        pendingKeys.has(key) ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
            <IconComponent className="h-4 w-4" aria-hidden="true" />
        );

    return (
        <PageContainer>
            <PageHeader
                icon={<ShieldAlert className="h-5 w-5" aria-hidden="true" />}
                title={t("diagnostics.title")}
                description={t("diagnostics.description")}
                actions={
                    <>
                        <Badge variant="destructiveSoft">
                            <ShieldAlert aria-hidden="true" />
                            {t("diagnostics.adminBadge")}
                        </Badge>
                        <Button
                            type="button"
                            size="sm"
                            onClick={handleBurstTest}
                            disabled={isBurstRunning}
                        >
                            {isBurstRunning ? (
                                <Loader2
                                    className="h-4 w-4 animate-spin"
                                    aria-hidden="true"
                                />
                            ) : (
                                <Zap className="h-4 w-4" aria-hidden="true" />
                            )}
                            {isBurstRunning
                                ? t("diagnostics.burstRunning")
                                : t("diagnostics.burstTest")}
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={handleClearLogs}
                            disabled={logs.length === 0 || isBurstRunning}
                        >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                            {t("diagnostics.clearLogs")}
                        </Button>
                    </>
                }
            />

            <InlineAlert
                variant="info"
                title={t("diagnostics.noticeTitle")}
                message={t("diagnostics.noticeMessage")}
            />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {/* Backend (.NET API) Card */}
                <Card>
                    <CardHeader className="pb-4">
                        <div className="flex items-start justify-between gap-3">
                            <div className="flex min-w-0 items-center gap-2.5">
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-info/15 text-info">
                                    <Server
                                        className="h-4 w-4"
                                        aria-hidden="true"
                                    />
                                </div>
                                <div className="min-w-0">
                                    <CardTitle className="truncate">
                                        {t("diagnostics.backend.title")}
                                    </CardTitle>
                                    <p className="truncate font-mono text-xs text-muted-foreground">
                                        {t("diagnostics.backend.endpointHint")}
                                    </p>
                                </div>
                            </div>
                            <Badge variant="info">backend-api</Badge>
                        </div>
                        <CardDescription>
                            {t("diagnostics.backend.description")}
                        </CardDescription>
                    </CardHeader>

                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                {t("diagnostics.actions.primaryHeading")}
                            </p>
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="justify-start"
                                    disabled={isActionDisabled(
                                        "backend:random_4xx"
                                    )}
                                    onClick={() =>
                                        void runAction(
                                            "backend:random_4xx",
                                            () =>
                                                triggerBackendError({
                                                    mode: "random_4xx",
                                                })
                                        )
                                    }
                                >
                                    {renderActionIcon(
                                        "backend:random_4xx",
                                        AlertTriangle
                                    )}
                                    {t("diagnostics.actions.random4xx")}
                                </Button>

                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="justify-start"
                                    disabled={isActionDisabled(
                                        "backend:random_5xx"
                                    )}
                                    onClick={() =>
                                        void runAction(
                                            "backend:random_5xx",
                                            () =>
                                                triggerBackendError({
                                                    mode: "random_5xx",
                                                })
                                        )
                                    }
                                >
                                    {renderActionIcon(
                                        "backend:random_5xx",
                                        Flame
                                    )}
                                    {t("diagnostics.actions.random5xx")}
                                </Button>

                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="justify-start"
                                    disabled={isActionDisabled(
                                        "backend:random_any"
                                    )}
                                    onClick={() =>
                                        void runAction(
                                            "backend:random_any",
                                            () =>
                                                triggerBackendError({
                                                    mode: "random_any",
                                                })
                                        )
                                    }
                                >
                                    {renderActionIcon(
                                        "backend:random_any",
                                        Shuffle
                                    )}
                                    {t("diagnostics.actions.randomAny")}
                                </Button>

                                <Button
                                    type="button"
                                    variant="destructive"
                                    size="sm"
                                    className="justify-start"
                                    disabled={isActionDisabled(
                                        "backend:unhandled"
                                    )}
                                    onClick={() =>
                                        void runAction(
                                            "backend:unhandled",
                                            () =>
                                                triggerBackendError({
                                                    mode: "unhandled",
                                                })
                                        )
                                    }
                                >
                                    {renderActionIcon("backend:unhandled", Bug)}
                                    <span className="truncate">
                                        {t("diagnostics.backend.unhandled")}
                                    </span>
                                </Button>

                                <Button
                                    type="button"
                                    variant="secondary"
                                    size="sm"
                                    className="justify-start sm:col-span-2"
                                    disabled={isActionDisabled("backend:slow")}
                                    onClick={() =>
                                        void runAction("backend:slow", () =>
                                            triggerSlowRequest(
                                                "backend",
                                                SLOW_DELAY_MS
                                            )
                                        )
                                    }
                                >
                                    {renderActionIcon("backend:slow", Clock)}
                                    {t("diagnostics.actions.slowRequest")}
                                </Button>
                            </div>
                        </div>

                        <div className="space-y-2 border-t border-border pt-3">
                            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                {t("diagnostics.actions.specificHeading")}
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                                {BACKEND_STATUS_CODES.map((code) => {
                                    const key = `backend:status:${code}`;
                                    const isPending = pendingKeys.has(key);
                                    return (
                                        <Button
                                            key={code}
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            className="h-8 min-w-[3.25rem] px-2.5 font-mono text-xs"
                                            disabled={isActionDisabled(key)}
                                            onClick={() =>
                                                void runAction(key, () =>
                                                    triggerBackendError({
                                                        mode: "specific",
                                                        statusCode: code,
                                                    })
                                                )
                                            }
                                        >
                                            {isPending ? (
                                                <Loader2
                                                    className="h-3.5 w-3.5 animate-spin"
                                                    aria-hidden="true"
                                                />
                                            ) : (
                                                code
                                            )}
                                        </Button>
                                    );
                                })}
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Python AI Service Card */}
                <Card>
                    <CardHeader className="pb-4">
                        <div className="flex items-start justify-between gap-3">
                            <div className="flex min-w-0 items-center gap-2.5">
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
                                    <Cpu
                                        className="h-4 w-4"
                                        aria-hidden="true"
                                    />
                                </div>
                                <div className="min-w-0">
                                    <CardTitle className="truncate">
                                        {t("diagnostics.python.title")}
                                    </CardTitle>
                                    <p className="truncate font-mono text-xs text-muted-foreground">
                                        {t("diagnostics.python.endpointHint")}
                                    </p>
                                </div>
                            </div>
                            <Badge variant="secondary">python-service</Badge>
                        </div>
                        <CardDescription>
                            {t("diagnostics.python.description")}
                        </CardDescription>
                    </CardHeader>

                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                {t("diagnostics.actions.primaryHeading")}
                            </p>
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="justify-start"
                                    disabled={isActionDisabled(
                                        "python:random_4xx"
                                    )}
                                    onClick={() =>
                                        void runAction(
                                            "python:random_4xx",
                                            () =>
                                                triggerPythonError({
                                                    mode: "random_4xx",
                                                })
                                        )
                                    }
                                >
                                    {renderActionIcon(
                                        "python:random_4xx",
                                        AlertTriangle
                                    )}
                                    {t("diagnostics.actions.random4xx")}
                                </Button>

                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="justify-start"
                                    disabled={isActionDisabled(
                                        "python:random_5xx"
                                    )}
                                    onClick={() =>
                                        void runAction(
                                            "python:random_5xx",
                                            () =>
                                                triggerPythonError({
                                                    mode: "random_5xx",
                                                })
                                        )
                                    }
                                >
                                    {renderActionIcon(
                                        "python:random_5xx",
                                        Flame
                                    )}
                                    {t("diagnostics.actions.random5xx")}
                                </Button>

                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="justify-start"
                                    disabled={isActionDisabled(
                                        "python:random_any"
                                    )}
                                    onClick={() =>
                                        void runAction(
                                            "python:random_any",
                                            () =>
                                                triggerPythonError({
                                                    mode: "random_any",
                                                })
                                        )
                                    }
                                >
                                    {renderActionIcon(
                                        "python:random_any",
                                        Shuffle
                                    )}
                                    {t("diagnostics.actions.randomAny")}
                                </Button>

                                <Button
                                    type="button"
                                    variant="destructive"
                                    size="sm"
                                    className="justify-start"
                                    disabled={isActionDisabled(
                                        "python:unhandled"
                                    )}
                                    onClick={() =>
                                        void runAction("python:unhandled", () =>
                                            triggerPythonError({
                                                mode: "unhandled",
                                            })
                                        )
                                    }
                                >
                                    {renderActionIcon("python:unhandled", Bug)}
                                    <span className="truncate">
                                        {t("diagnostics.python.unhandled")}
                                    </span>
                                </Button>

                                <Button
                                    type="button"
                                    variant="secondary"
                                    size="sm"
                                    className="justify-start sm:col-span-2"
                                    disabled={isActionDisabled("python:slow")}
                                    onClick={() =>
                                        void runAction("python:slow", () =>
                                            triggerSlowRequest(
                                                "python",
                                                SLOW_DELAY_MS
                                            )
                                        )
                                    }
                                >
                                    {renderActionIcon("python:slow", Clock)}
                                    {t("diagnostics.actions.slowRequest")}
                                </Button>
                            </div>
                        </div>

                        <div className="space-y-2 border-t border-border pt-3">
                            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                {t("diagnostics.actions.specificHeading")}
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                                {PYTHON_STATUS_CODES.map((code) => {
                                    const key = `python:status:${code}`;
                                    const isPending = pendingKeys.has(key);
                                    return (
                                        <Button
                                            key={code}
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            className="h-8 min-w-[3.25rem] px-2.5 font-mono text-xs"
                                            disabled={isActionDisabled(key)}
                                            onClick={() =>
                                                void runAction(key, () =>
                                                    triggerPythonError({
                                                        mode: "specific",
                                                        statusCode: code,
                                                    })
                                                )
                                            }
                                        >
                                            {isPending ? (
                                                <Loader2
                                                    className="h-3.5 w-3.5 animate-spin"
                                                    aria-hidden="true"
                                                />
                                            ) : (
                                                code
                                            )}
                                        </Button>
                                    );
                                })}
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Live Request & Response Log Card */}
            <Card>
                <CardHeader className="gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2">
                            <Activity
                                className="h-4 w-4 shrink-0 text-primary"
                                aria-hidden="true"
                            />
                            <CardTitle>{t("diagnostics.logs.title")}</CardTitle>
                        </div>
                        <CardDescription>
                            {t("diagnostics.logs.description")}
                        </CardDescription>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                        <Badge variant="neutral">
                            {t("diagnostics.logs.total", {
                                count: stats.total,
                            })}
                        </Badge>
                        <Badge variant="success">
                            {t("diagnostics.logs.count2xx", {
                                count: stats.count2xx,
                            })}
                        </Badge>
                        <Badge variant="warning">
                            {t("diagnostics.logs.count4xx", {
                                count: stats.count4xx,
                            })}
                        </Badge>
                        <Badge variant="destructiveSoft">
                            {t("diagnostics.logs.count5xx", {
                                count: stats.count5xx,
                            })}
                        </Badge>
                    </div>
                </CardHeader>

                <CardContent>
                    {logs.length === 0 ? (
                        <StateMessage
                            variant="empty"
                            compact
                            title={t("diagnostics.logs.emptyTitle")}
                            description={t("diagnostics.logs.emptyDesc")}
                        />
                    ) : (
                        <div className="max-h-[32rem] overflow-y-auto rounded-lg border border-border bg-surface-subtle/40 divide-y divide-border">
                            {logs.map((entry) => {
                                const isCopied = copiedId === entry.id;
                                return (
                                    <div
                                        key={entry.id}
                                        className="flex flex-col gap-2.5 bg-card/80 p-3.5 transition-colors hover:bg-surface-subtle/70 sm:p-4"
                                    >
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <div className="flex min-w-0 flex-wrap items-center gap-2">
                                                <Badge
                                                    variant={getStatusBadgeVariant(
                                                        entry.statusCode
                                                    )}
                                                    className="font-mono"
                                                >
                                                    {entry.statusCode === 0
                                                        ? t(
                                                              "diagnostics.logs.networkStatus"
                                                          )
                                                        : entry.statusCode}
                                                </Badge>
                                                <Badge
                                                    variant={getServiceBadgeVariant(
                                                        entry.service
                                                    )}
                                                >
                                                    {entry.service}
                                                </Badge>
                                                <span className="font-mono text-xs font-semibold text-foreground">
                                                    {entry.code}
                                                </span>
                                                <span className="truncate font-mono text-xs text-muted-foreground">
                                                    {entry.endpoint}
                                                </span>
                                            </div>

                                            <div className="flex shrink-0 items-center gap-3 font-mono text-xs text-muted-foreground">
                                                <span>
                                                    {t(
                                                        "diagnostics.logs.latencyMs",
                                                        {
                                                            ms: entry.durationMs,
                                                        }
                                                    )}
                                                </span>
                                                <span>
                                                    {formatLogTime(
                                                        entry.timestamp,
                                                        i18n.language
                                                    )}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                                            <p className="min-w-0 flex-1 break-words text-sm text-foreground">
                                                {entry.message}
                                            </p>

                                            {entry.traceId ? (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        void handleCopyTraceId(
                                                            entry.id,
                                                            entry.traceId
                                                        )
                                                    }
                                                    aria-label={t(
                                                        "diagnostics.logs.copyTraceAria",
                                                        {
                                                            traceId:
                                                                entry.traceId,
                                                        }
                                                    )}
                                                    className={cn(
                                                        "inline-flex w-fit max-w-full shrink-0 items-center gap-1.5 rounded-md border border-border bg-surface-subtle px-2.5 py-1 font-mono text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1"
                                                    )}
                                                >
                                                    <span className="text-muted-foreground/80">
                                                        {t(
                                                            "diagnostics.logs.traceLabel"
                                                        )}
                                                        :
                                                    </span>
                                                    <span className="max-w-[14rem] truncate text-foreground">
                                                        {entry.traceId}
                                                    </span>
                                                    {isCopied ? (
                                                        <Check
                                                            className="h-3.5 w-3.5 shrink-0 text-success"
                                                            aria-hidden="true"
                                                        />
                                                    ) : (
                                                        <Copy
                                                            className="h-3.5 w-3.5 shrink-0"
                                                            aria-hidden="true"
                                                        />
                                                    )}
                                                </button>
                                            ) : (
                                                <span className="shrink-0 font-mono text-xs text-muted-foreground">
                                                    {t(
                                                        "diagnostics.logs.noTrace"
                                                    )}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </CardContent>
            </Card>
        </PageContainer>
    );
}
