#!/usr/bin/env python3
"""Render a concise Markdown summary for Trivy JSON reports into GITHUB_STEP_SUMMARY."""

from __future__ import annotations

import argparse
import json
import os
from pathlib import Path

SEVERITY_ORDER = {"CRITICAL": 0, "HIGH": 1}


def parse_report(path: Path, label: str | None) -> tuple[list[tuple[str, int, int]], list[tuple[str, str, str, str, str]]]:
    data = json.loads(path.read_text(encoding="utf-8"))
    results = data.get("Results") or []
    rows: list[tuple[str, int, int]] = []
    findings: list[tuple[str, str, str, str, str]] = []

    if label:
        crit = 0
        high = 0
        for res in results:
            for item in res.get("Vulnerabilities") or []:
                sev = (item.get("Severity") or "").upper()
                if sev == "CRITICAL":
                    crit += 1
                elif sev == "HIGH":
                    high += 1
                findings.append((sev, label, item.get("VulnerabilityID", ""), item.get("PkgName", ""), item.get("FixedVersion", "")))
        rows.append((label, crit, high))
        return rows, findings

    for res in results:
        target = res.get("Target", "unknown")
        crit = 0
        high = 0
        for item in res.get("Vulnerabilities") or []:
            sev = (item.get("Severity") or "").upper()
            if sev == "CRITICAL":
                crit += 1
            elif sev == "HIGH":
                high += 1
            findings.append((sev, target, item.get("VulnerabilityID", ""), item.get("PkgName", ""), item.get("FixedVersion", "")))
        for item in res.get("Misconfigurations") or []:
            sev = (item.get("Severity") or "").upper()
            if sev == "CRITICAL":
                crit += 1
            elif sev == "HIGH":
                high += 1
            findings.append((sev, target, item.get("ID", ""), item.get("Title", ""), ""))
        if crit or high:
            rows.append((target, crit, high))

    return rows, findings


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--title", required=True)
    parser.add_argument("--header", default="Target")
    parser.add_argument("reports", nargs="+", help="Either <path> (fs mode) or <label>=<path> (image mode)")
    args = parser.parse_args()

    rows: list[tuple[str, int, int]] = []
    findings: list[tuple[str, str, str, str, str]] = []
    found_any = False

    for spec in args.reports:
        if "=" in spec:
            label, raw_path = spec.split("=", 1)
        else:
            label, raw_path = None, spec

        path = Path(raw_path)
        if not path.is_file():
            continue

        try:
            r, f = parse_report(path, label)
        except (OSError, json.JSONDecodeError):
            continue

        found_any = True
        rows.extend(r)
        findings.extend(f)

    if not found_any:
        return 0

    lines = [f"## {args.title}", ""]
    if not rows:
        lines.append("No `HIGH` or `CRITICAL` vulnerabilities/misconfigurations found.")
    else:
        lines.extend([f"| {args.header} | Critical | High |", "| --- | ---: | ---: |"])
        for name, crit, high in rows:
            lines.append(f"| `{name}` | {crit} | {high} |")

        if findings:
            findings.sort(key=lambda x: (SEVERITY_ORDER.get(x[0], 9), x[1], x[2]))
            lines.extend(["", "### Top 10 Findings", ""])
            for sev, target, fid, name, fixed in findings[:10]:
                fix_note = f" (fix: `{fixed}`)" if fixed else ""
                lines.append(f"- **{sev}** `{fid}` in `{target}` — {name}{fix_note}")

    output = "\n".join(lines) + "\n"
    summary_path = os.environ.get("GITHUB_STEP_SUMMARY")
    if summary_path:
        with open(summary_path, "a", encoding="utf-8") as fh:
            fh.write(output)
        print("Trivy report written to GitHub Actions Step Summary. Check the Summary tab for details.")
    else:
        print(output)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
