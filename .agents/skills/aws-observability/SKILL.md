---
name: aws-observability
description: >-
  Token-safe, read-only AWS CloudWatch log/metric triage and monitoring config guidelines.
  Use when querying AWS/server logs, designing alarms, or configuring CloudWatch/retention.
---

# AWS Observability & Safe Log Triage

Reply to the user in concise Vietnamese.

## Strict Read-Only Guardrails
- Live inspection permits ONLY read-only operations (`describe-*`, `list-*`, `get-*`, `filter-log-events`, `start-query`/`get-query-results`, read-only `tail`/`grep`/`docker logs`).
- NEVER run mutating commands (`put-*`, `delete-*`, `update-*`, `apply`, `deploy`, `destroy`, `restart`) or expose secrets, tokens, or credentials.

## Mandatory Server-Side Filtering
Consult `AGENTS.md` Ops & Log Map first. Never fetch unfiltered logs or full JSON blobs:
- **CloudWatch Filter**: always bound `--start-time`, `--end-time`, `--filter-pattern`, `--max-items`, and `--query`:
  `aws logs filter-log-events --log-group-name <group> --start-time <ms> --filter-pattern "?ERROR ?Exception" --max-items 30 --query 'events[].{t:timestamp,m:message}'`
- **Logs Insights**: filter by level/requestId and always end with `| sort @timestamp desc | limit 50`.
- **Describe/Metrics**: always narrow with `--query` and `--max-items`; cap local output to `<=60` lines and `<=6 KB` via `jq` or `head`/`tail`.

## Alarm & Retention Hygiene
- Alert on user-impacting symptoms (5xx rate, p95 latency, DLQ depth, unhealthy targets, disk/OOM near threshold), not noisy transient CPU spikes.
- Set explicit evaluation periods + `TreatMissingData` appropriately (`notBreaching` vs `breaching` for heartbeats) to prevent alarm fatigue.
- Always configure finite log group retention (e.g., 7-30 days non-prod, 30-90 days prod) instead of `Never expire`.
- Keep metric dimensions and structured log keys low-cardinality (never put userId, requestId, or raw URLs in CloudWatch metric dimensions).
