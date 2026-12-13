import asyncio
from datetime import datetime, timezone
import random
from typing import Literal

from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel

router = APIRouter()

_STATUS_POOLS: dict[str, tuple[int, ...]] = {
    "random_4xx": (400, 403, 404, 409, 422, 429),
    "random_5xx": (500, 502, 503),
    "random_any": (400, 403, 404, 409, 422, 429, 500, 502, 503),
}

_ERROR_CATALOG: dict[int, tuple[tuple[str, str], ...]] = {
    400: (
        ("PY_DIAG.BAD_REQUEST", "Malformed solver payload: missing required 'content' field."),
        ("PY_DIAG.INVALID_TASK_TYPE", "Unsupported AI task type supplied in request payload."),
        ("PY_DIAG.EMPTY_EXPRESSION", "Input expression cannot be empty or whitespace-only."),
    ),
    403: (
        ("PY_DIAG.FORBIDDEN", "Caller is not authorized to invoke internal diagnostics model."),
        ("PY_DIAG.POLICY_BLOCKED", "Request rejected by AI safety guardrail policy."),
        ("PY_DIAG.TENANT_DENIED", "Tenant scope does not permit access to this solver tier."),
    ),
    404: (
        ("PY_DIAG.RESOURCE_NOT_FOUND", "Requested knowledge base rule entry was not found."),
        ("PY_DIAG.PROMPT_TEMPLATE_MISSING", "Prompt template version could not be located."),
        ("PY_DIAG.SESSION_NOT_FOUND", "Referenced solver context session does not exist."),
    ),
    409: (
        ("PY_DIAG.CACHE_CONFLICT", "Knowledge base cache refresh already in progress."),
        ("PY_DIAG.DUPLICATE_JOB", "An identical solver request is currently being processed."),
        ("PY_DIAG.VERSION_CONFLICT", "Rule schema version mismatch detected during evaluation."),
    ),
    422: (
        ("PY_DIAG.SYNTAX_PARSE_ERROR", "Unable to parse symbolic logic formula at token index 14."),
        ("PY_DIAG.SCHEMA_VALIDATION_FAILED", "Context metadata failed semantic constraint validation."),
        ("PY_DIAG.TOKEN_LIMIT_EXCEEDED", "Prompt payload exceeds maximum allowed 8192 input tokens."),
    ),
    429: (
        ("PY_DIAG.RATE_LIMITED", "Upstream LLM provider rate limit reached; retry after backoff."),
        ("PY_DIAG.QUOTA_EXHAUSTED", "Per-minute inference token quota exceeded for worker."),
        ("PY_DIAG.CONCURRENCY_LIMIT", "Maximum concurrent solver executions reached on this instance."),
    ),
    500: (
        ("PY_DIAG.INTERNAL_ERROR", "Unexpected state transition inside knowledge base inference engine."),
        ("PY_DIAG.SERIALIZATION_FAILURE", "Failed to serialize structured solver proof tree response."),
        ("PY_DIAG.WORKER_FAULT", "Inference pipeline terminated unexpectedly during step reduction."),
    ),
    502: (
        ("PY_DIAG.UPSTREAM_BAD_GATEWAY", "OpenRouter upstream returned an invalid gateway response."),
        ("PY_DIAG.PROVIDER_EMPTY_STREAM", "Upstream model stream closed prematurely without completion."),
        ("PY_DIAG.BAD_UPSTREAM_JSON", "Upstream AI provider returned malformed JSON payload."),
    ),
    503: (
        ("PY_DIAG.SERVICE_UNAVAILABLE", "Knowledge base cache is warming up and temporarily unavailable."),
        ("PY_DIAG.DB_POOL_EXHAUSTED", "AI database connection pool saturated under synthetic load."),
        ("PY_DIAG.MODEL_OVERLOADED", "Selected LLM model backend is currently overloaded."),
    ),
}

_UNHANDLED_ERRORS: tuple[str, ...] = (
    "Simulated unhandled RuntimeError in python-service inference pipeline",
    "Simulated unhandled worker crash while evaluating knowledge base graph",
    "Simulated unexpected null dereference in LLM response post-processor",
)


class DiagnosticErrorRequest(BaseModel):
    mode: Literal["random_4xx", "random_5xx", "random_any", "specific", "unhandled"] = "random_any"
    status_code: int | None = None
    scenario: str | None = None


class DiagnosticSlowRequest(BaseModel):
    delay_ms: int = 1500


@router.post("/error")
async def simulate_error(
    request: Request,
    req: DiagnosticErrorRequest | None = None,
) -> JSONResponse:
    payload = req or DiagnosticErrorRequest()
    request_id = request.headers.get("x-request-id") or ""

    if payload.mode == "unhandled":
        raise RuntimeError(random.choice(_UNHANDLED_ERRORS))

    if payload.mode == "specific":
        chosen_status = (
            payload.status_code
            if payload.status_code is not None and 400 <= payload.status_code <= 599
            else 400
        )
    else:
        chosen_status = random.choice(_STATUS_POOLS[payload.mode])

    candidates = _ERROR_CATALOG.get(chosen_status)
    if candidates:
        code, message = random.choice(candidates)
    else:
        code = f"PY_DIAG.HTTP_{chosen_status}"
        message = f"Simulated HTTP {chosen_status} error from python-service."

    return JSONResponse(
        status_code=chosen_status,
        content={
            "service": "python-service",
            "statusCode": chosen_status,
            "code": code,
            "message": message,
            "scenario": payload.scenario or payload.mode,
            "requestId": request_id,
            "timestamp": datetime.now(timezone.utc).isoformat(),
        },
    )


@router.post("/slow")
async def simulate_slow(
    request: Request,
    req: DiagnosticSlowRequest | None = None,
) -> dict[str, object]:
    payload = req or DiagnosticSlowRequest()
    request_id = request.headers.get("x-request-id") or ""
    delay_ms = max(100, min(5000, payload.delay_ms))

    await asyncio.sleep(delay_ms / 1000.0)

    return {
        "service": "python-service",
        "statusCode": 200,
        "code": "PY_DIAG.SLOW_RESPONSE",
        "message": f"Simulated python-service latency ({delay_ms}ms)",
        "delayMs": delay_ms,
        "requestId": request_id,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }
