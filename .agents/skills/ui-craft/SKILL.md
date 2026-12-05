---
name: ui-craft
description: >-
  Lean UI development standards for React/Tailwind/Radix interfaces. Use when building,
  updating, or reviewing frontend layouts, components, styling, or interaction states.
---

# UI Craft Standards

Reply to the user in concise Vietnamese.

## Reuse First
- Reuse existing UI primitives (`Frontend/components/`), Radix components, Tailwind utility tokens, `clsx`/`tailwind-merge`, and hooks before creating new elements.
- Zero speculative wrapper components, theme layers, or abstraction indirection for single-use views.

## Layout & Visual Hierarchy
- Establish clear hierarchy with consistent spacing, typography scale, contrast, and alignment; avoid arbitrary inline styles or magic pixel values when Tailwind tokens exist.
- Design mobile-first / responsive layouts (`sm:`, `md:`, `lg:`) with safe text wrapping and overflow handling (`truncate`, `min-w-0`, scrollable containers).

## Required UI States
Every data-driven view or form MUST handle four states explicitly:
1. **Loading**: compact skeleton or spinner preserving layout stability.
2. **Empty**: clear, concise state with a direct next action.
3. **Error**: actionable message + retry path without leaking raw stack traces.
4. **Disabled / Pending**: prevent duplicate form or mutation submissions.

## Accessibility & Verification
- Preserve semantic HTML, accessible button/input labels, keyboard navigation, and visible focus rings.
- Do NOT launch the built-in `browser` agent or run dev/build servers automatically; invoke the `browser` agent ONLY when the user explicitly asks to preview, inspect, or test live UI.
