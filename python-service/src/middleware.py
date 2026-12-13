from datetime import datetime, timezone
import logging
import time
import uuid

from starlette.datastructures import MutableHeaders
from starlette.responses import JSONResponse
from starlette.types import ASGIApp, Message, Receive, Scope, Send

logger = logging.getLogger("python_service.http")

_REQUEST_ID_HEADER = b"x-request-id"


class RequestLoggingMiddleware:
    """Pure ASGI middleware for structured request logging, request ID correlation, and unhandled error capture."""

    def __init__(self, app: ASGIApp) -> None:
        self.app = app

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        raw_headers = list(scope.get("headers") or [])
        request_id = self._extract_request_id(raw_headers)
        if not request_id:
            request_id = uuid.uuid4().hex[:12]
            scope = {
                **scope,
                "headers": [
                    *[(k, v) for k, v in raw_headers if k.lower() != _REQUEST_ID_HEADER],
                    (_REQUEST_ID_HEADER, request_id.encode("latin-1")),
                ],
            }

        method = scope.get("method", "-")
        path = scope.get("path", "-")
        client = scope.get("client")
        client_ip = client[0] if client else "-"

        status_code = 500
        response_started = False
        start_time = time.perf_counter()

        async def send_wrapper(message: Message) -> None:
            nonlocal status_code, response_started
            if message["type"] == "http.response.start":
                response_started = True
                status_code = int(message["status"])
                headers = MutableHeaders(scope=message)
                headers["x-request-id"] = request_id
            await send(message)

        try:
            await self.app(scope, receive, send_wrapper)
        except Exception as exc:
            duration_ms = (time.perf_counter() - start_time) * 1000.0
            logger.error(
                "HTTP %s %s -> 500 (%.1fms) request_id=%s client=%s",
                method,
                path,
                duration_ms,
                request_id,
                client_ip,
                exc_info=True,
            )
            if not response_started:
                response = JSONResponse(
                    status_code=500,
                    content={
                        "service": "python-service",
                        "statusCode": 500,
                        "code": "PY_DIAG.UNHANDLED_EXCEPTION",
                        "message": str(exc) or "Unhandled server exception",
                        "requestId": request_id,
                        "timestamp": datetime.now(timezone.utc).isoformat(),
                    },
                    headers={"x-request-id": request_id},
                )
                await response(scope, receive, send)
                return
            raise

        duration_ms = (time.perf_counter() - start_time) * 1000.0

        log_fn = (
            logger.error
            if status_code >= 500
            else logger.warning
            if status_code >= 400
            else logger.info
        )
        log_fn(
            "HTTP %s %s -> %d (%.1fms) request_id=%s client=%s",
            method,
            path,
            status_code,
            duration_ms,
            request_id,
            client_ip,
        )

    @staticmethod
    def _extract_request_id(headers: list[tuple[bytes, bytes]]) -> str:
        for name, value in headers:
            if name.lower() == _REQUEST_ID_HEADER:
                decoded = value.decode("latin-1").strip()
                if decoded:
                    return decoded
        return ""
