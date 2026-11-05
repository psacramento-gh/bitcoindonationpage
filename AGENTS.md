<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->


## Code Review Rules

For each actionable finding, use separate paragraphs:

**Problem:** Explain the bug in plain English, with a concrete example.

**Trigger:** When does it happen? Is production affected?

**Impact:** Explain the consequences and whether it should block merging.

**Fix:** Suggest a solution and how to verify it.

**Technical:** Provide detailed, actionable analysis for coding agents: root cause, affected code paths, relevant files/lines, edge cases, and implementation considerations.

Keep the first four sections concise and non-technical. Preserve severity labels. Distinguish confirmed bugs from potential risks. Avoid speculation, unnecessary jargon, and references to these instructions.
