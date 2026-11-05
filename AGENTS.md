<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Code Review Rules

For each actionable finding, preserve its severity label and use exactly five sections in this order: Problem, Trigger, IMPACT, Fix, Technical.

### Section Content

**IMPACT:** Explain the practical consequences, their severity, and whether the issue should block merging. Consider actual exposure, not just theoretical risks.

**Problem:** Explain the bug in plain English, with a concrete example showing actual versus expected behavior.

**Trigger:** Describe the conditions required to reproduce it. Clarify whether the affected code is reachable in production, experimental, or currently unused.

**Fix:** Recommend a specific solution and how to verify it, including relevant regression tests.

**Technical:** Provide detailed, actionable guidance for coding agents. Explain the root cause, execution path, and evidence supporting the finding. Reference exact files, functions, and lines when available. Cover relevant edge cases, implementation considerations, regression tests, and potential side effects. Prioritize information that helps an agent implement and validate the fix rather than repeating earlier sections. Allow additional detail when the issue is complex.

### Markdown Formatting (Mandatory)

- Each section MUST be a separate Markdown paragraph.
- Insert exactly one completely blank line between sections (`\n\n`).
- Begin each paragraph with its bold label (`**Problem:**`, etc.).
- NEVER place two section labels in the same paragraph or line.
- Do not rely on visual line wrapping or soft line breaks for separation.
- Keep Technical as the final and potentially longest section.

Required output structure:

```markdown
**Problem:** Explanation.

**Trigger:** Explanation.

**IMPACT:** Explanation.

**Fix:** Explanation.

**Technical:** Detailed technical analysis.
```

### General Guidelines

- Keep the first four sections concise, accessible, and mostly non-technical.
- Distinguish confirmed bugs from potential risks; explicitly identify unverified assumptions.
- Ground findings in actual code behavior. Never invent evidence, file references, or test results.
- Calibrate severity to realistic impact and current code reachability.
- Avoid repetition, speculation, unnecessary jargon, and references to these instructions.
- Report only actionable issues introduced or materially affected by the proposed changes.
- Before submitting, verify that all five sections are present, correctly ordered, and separated by blank lines.
- Report only actionable issues introduced or materially affected by the proposed changes.
