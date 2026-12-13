import axios from "axios";
import apiClient from "./axios-client";

export type DiagnosticMode =
    | "random_4xx"
    | "random_5xx"
    | "random_any"
    | "specific"
    | "unhandled";

export type DiagnosticServiceTarget = "backend" | "python";

export interface DiagnosticErrorRequest {
    mode: DiagnosticMode;
    statusCode?: number;
    scenario?: string;
}

export interface DiagnosticSlowRequest {
    target: DiagnosticServiceTarget;
    delayMs?: number;
}

interface DiagnosticApiPayload {
    service?: string;
    statusCode?: number;
    code?: string;
    message?: string;
    scenario?: string;
    traceId?: string;
    delayMs?: number;
    timestamp?: string;
}

export interface DiagnosticLogEntry {
    id: string;
    service: string;
    scenario: string;
    endpoint: string;
    statusCode: number;
    code: string;
    message: string;
    traceId: string;
    durationMs: number;
    timestamp: string;
    ok: boolean;
}

function createLogId(): string {
    if (
        typeof crypto !== "undefined" &&
        typeof crypto.randomUUID === "function"
    ) {
        return crypto.randomUUID();
    }
    return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function readHeaderString(
    headers: unknown,
    name: string
): string | undefined {
    if (!headers || typeof headers !== "object") {
        return undefined;
    }

    const headerMap = headers as Record<string, unknown>;
    const direct = headerMap[name] ?? headerMap[name.toLowerCase()];
    if (typeof direct === "string" && direct.trim()) {
        return direct.trim();
    }

    if (
        "get" in headerMap &&
        typeof (headerMap as { get?: unknown }).get === "function"
    ) {
        const value = (headerMap as { get: (key: string) => unknown }).get(name);
        if (typeof value === "string" && value.trim()) {
            return value.trim();
        }
    }

    return undefined;
}

function asDiagnosticPayload(data: unknown): DiagnosticApiPayload {
    if (!data || typeof data !== "object") {
        return {};
    }
    return data as DiagnosticApiPayload;
}

async function executeDiagnosticRequest(
    endpoint: string,
    payload: DiagnosticErrorRequest | DiagnosticSlowRequest,
    fallbackService: string,
    scenario: string
): Promise<DiagnosticLogEntry> {
    const startedAt = performance.now();

    try {
        const response = await apiClient.post<DiagnosticApiPayload>(
            endpoint,
            payload
        );
        const durationMs = Math.round(performance.now() - startedAt);
        const body = asDiagnosticPayload(response.data);
        const headerTraceId = readHeaderString(response.headers, "x-trace-id");
        const statusCode = body.statusCode ?? response.status;

        return {
            id: createLogId(),
            service: body.service ?? fallbackService,
            scenario: body.scenario ?? scenario,
            endpoint,
            statusCode,
            code: body.code ?? `HTTP_${statusCode}`,
            message: body.message ?? response.statusText ?? "OK",
            traceId: body.traceId ?? headerTraceId ?? "",
            durationMs,
            timestamp: body.timestamp ?? new Date().toISOString(),
            ok: statusCode >= 200 && statusCode < 300,
        };
    } catch (error: unknown) {
        const durationMs = Math.round(performance.now() - startedAt);

        if (axios.isAxiosError(error)) {
            const response = error.response;
            const body = asDiagnosticPayload(response?.data);
            const headerTraceId = readHeaderString(
                response?.headers,
                "x-trace-id"
            );
            const statusCode = body.statusCode ?? response?.status ?? 0;

            return {
                id: createLogId(),
                service: body.service ?? fallbackService,
                scenario: body.scenario ?? scenario,
                endpoint,
                statusCode,
                code:
                    body.code ??
                    (statusCode === 0 ? "NETWORK_ERROR" : `HTTP_${statusCode}`),
                message:
                    body.message ??
                    response?.statusText ??
                    error.message ??
                    "Request failed",
                traceId: body.traceId ?? headerTraceId ?? "",
                durationMs,
                timestamp: body.timestamp ?? new Date().toISOString(),
                ok: false,
            };
        }

        const fallbackMessage =
            error instanceof Error ? error.message : "Unknown error";

        return {
            id: createLogId(),
            service: fallbackService,
            scenario,
            endpoint,
            statusCode: 0,
            code: "CLIENT_ERROR",
            message: fallbackMessage,
            traceId: "",
            durationMs,
            timestamp: new Date().toISOString(),
            ok: false,
        };
    }
}

export function triggerBackendError(
    request: DiagnosticErrorRequest
): Promise<DiagnosticLogEntry> {
    const scenario =
        request.scenario ??
        (request.mode === "specific" && request.statusCode
            ? `specific_${request.statusCode}`
            : request.mode);

    return executeDiagnosticRequest(
        "/admin/diagnostics/backend-error",
        request,
        "backend-api",
        scenario
    );
}

export function triggerPythonError(
    request: DiagnosticErrorRequest
): Promise<DiagnosticLogEntry> {
    const scenario =
        request.scenario ??
        (request.mode === "specific" && request.statusCode
            ? `specific_${request.statusCode}`
            : request.mode);

    return executeDiagnosticRequest(
        "/admin/diagnostics/python-error",
        request,
        "python-service",
        scenario
    );
}

export function triggerSlowRequest(
    target: DiagnosticServiceTarget,
    delayMs = 1500
): Promise<DiagnosticLogEntry> {
    const fallbackService =
        target === "backend" ? "backend-api" : "python-service";

    return executeDiagnosticRequest(
        "/admin/diagnostics/slow",
        { target, delayMs },
        fallbackService,
        `slow_${delayMs}ms`
    );
}
