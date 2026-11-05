<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Code Review Rules

Report only actionable issues introduced or materially affected by the changes. Preserve severity labels, distinguish confirmed bugs from potential risks, and prioritize realistic impact over theoretical concerns.

For each finding, use exactly this GitHub Markdown structure, with one blank line between sections:

```markdown
> [!WARNING]
> **IMPACT:** Practical consequences, severity, and whether the issue should block merging.

**Problem:** Plain-English explanation with actual vs. expected behavior.

**Trigger:** Conditions that cause the issue, including production reachability and current usage.

**Fix:** Recommended correction and how to verify it.

**Technical:** Detailed, actionable analysis for coding agents. Identify the root cause, exact source file path and function, affected code path, supporting evidence, implementation considerations, edge cases, and regression tests.
```

### Guidelines

- Keep the first four sections concise, accessible, and mostly non-technical.
- Make Technical sufficiently detailed for an agent to implement and validate the fix, without repetition or unnecessary boilerplate.
- Include line numbers when useful; never invent code locations, evidence, or test results.
- Calibrate severity based on demonstrated consequences, current reachability, and whether the affected behavior is introduced or activated by the changes. Avoid overstating urgency for unused experimental code.
- Keep all five sections separate, with the WARNING callout containing only IMPACT.
- Verify Markdown formatting before submitting.
- Do not reference AGENTS.md, review instructions, or formatting rules in findings unless they are directly relevant to the reported bug.
