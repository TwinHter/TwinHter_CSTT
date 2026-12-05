---
name: cicd-ops
description: >-
  Lean CI/CD authoring and review checklist. Use when creating, editing, or evaluating
  CI/CD workflows, Docker builds, deployment pipelines, and release gates.
---

# CI/CD Authoring & Evaluation

Reply to the user in concise Vietnamese.

## Pinning & Supply Chain
- Pin third-party actions to full commit SHAs (with version comment) or immutable tags; pin base Docker images to explicit versions/digests (never `:latest`).
- Set minimal `permissions:` per job; NEVER use broad write-all tokens or wildcard IAM (`*`).

## Authentication & Secrets
- Prefer short-lived OIDC role assumption (e.g., AWS OIDC `AssumeRoleWithWebIdentity`) over static long-lived keys.
- Never echo secrets, env dumps, or auth headers into workflow logs; pass secrets only to the exact step that needs them.
- Enforce a deterministic CI secret scanner (`gitleaks` or `trivy fs --scanners secret`) so secret detection does not rely solely on AI review.

## Speed & Fail-Fast Ordering
- Order stages cheapest-first: format/lint/typecheck -> unit checks -> build -> container/package -> deploy.
- Cache dependencies cleanly (`npm`/lockfile, NuGet packages, `pip`, Docker BuildKit layer cache) with lockfile-based keys.
- Use path filters and concurrency groups (`cancel-in-progress: true` for PRs, never cancel in-flight prod deploys).

## Log, Artifact & Rollout Safety
- Cap artifact retention (e.g., 7-14 days) and avoid dumping verbose debug logs by default.
- Require explicit environment approval / branch protection for production deploys.
- Include health-check verification and a documented, fast rollback path (previous image digest or task/release revision).
- Never trigger live deploys or mutating cloud steps from agent sessions unless explicitly requested.
