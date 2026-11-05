<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Code Review Rules

For each actionable finding, preserve its severity label and use exactly five sections in this order: IMPACT, Problem, Trigger, Fix, Technical.

### Section Content

**IMPACT:** Explain the practical consequences, their severity, and whether the issue should block merging. Consider actual exposure, not just theoretical risks.

**Problem:** Explain the bug in plain English, with a concrete example showing actual versus expected behavior.

**Trigger:** Describe the conditions required to reproduce it. Clarify whether the affected code is reachable in production, experimental, or currently unused.

**Fix:** Recommend a specific solution and how to verify it, including relevant regression tests.

**Technical:** Provide detailed, actionable guidance that enables a coding agent to investigate, implement, and validate the fix. Include, where relevant:

- **Code location:** Identify the exact file path, function, and line number or range responsible for the issue. Reference related files or callers when they help explain the problem.
- **Root cause:** Explain the faulty logic, incorrect assumption, or missing validation and why it produces the observed behavior.
- **Execution path:** Describe how the affected code is reached and how the defect propagates through relevant functions or components.
- **Evidence:** Reference specific code conditions, reproduction results, or tests supporting the diagnosis. Clearly distinguish verified behavior from assumptions.
- **Implementation guidance:** Identify what should change, where to change it, and which existing behaviors or contracts must be preserved.
- **Edge cases and regression tests:** Specify meaningful inputs, boundary conditions, expected results, and potential side effects to verify.

Prioritize details that help an agent locate and fix the issue without additional investigation. Be thorough for complex findings but concise for straightforward ones. Do not repeat the earlier sections or invent missing technical details.

### Markdown Formatting (Mandatory)

- Render IMPACT inside a GitHub Markdown WARNING alert (`> [!WARNING]`).
- Place `> [!WARNING]` on its own line, followed by `> **IMPACT:**` and the impact description on the next line.
- Do not put other sections inside the WARNING alert.
- Each remaining section MUST be a separate Markdown paragraph.
- Insert exactly one completely blank line (`\n\n`) between sections, including after the WARNING alert.
- Begin each section with its bold label.
- Always write `IMPACT` in uppercase. Keep the other labels in title case.
- NEVER place two section labels in the same paragraph or line.
- Do not rely on visual line wrapping or soft line breaks for separation.
- Keep Technical as the final and potentially longest section. Write it as coherent prose rather than a mandatory checklist.

Required output structure:

```markdown
> [!WARNING]
> **IMPACT:** Explanation of consequences and merge-blocking severity.

**Problem:** Explanation with concrete example.

**Trigger:** Conditions and production exposure.

**Fix:** Recommended solution and verification.

**Technical:** Exact code location, root cause, execution path, supporting evidence, implementation details, edge cases, and regression tests.
```

### General Guidelines

- Keep the first four sections concise, accessible, and mostly non-technical.
- Distinguish confirmed bugs from potential risks; explicitly identify unverified assumptions.
- Ground findings in actual code behavior. Never invent evidence, file references, line numbers, or test results.
- Calibrate severity to realistic impact and current code reachability.
- Avoid repetition, speculation, unnecessary jargon, and references to these instructions.
- Report only actionable issues introduced or materially affected by the proposed changes.
- Before submitting, verify that the WARNING alert is correctly formatted, all five sections are present and separated by blank lines, and Technical provides sufficient implementation guidance.
