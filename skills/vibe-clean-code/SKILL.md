---
name: vibe-clean-code
description: Coding standards for fast, readable, reliable application code. Covers data patterns and queries, structure, naming, types, error handling, logging, caching, performance and tests. Use whenever writing, adding, changing, refactoring, reviewing or optimizing app code, including new features, APIs, database queries and components, and when someone says the code is messy, the app is slow, logs are missing, or wants every future AI session to follow the same standards.
---

# Vibe Clean Code

Write code the next person, or the next AI session, can change safely. Work in one of three modes:

- **Build:** writing or changing code. Apply the rules below as you go; don't deliver a lecture about them.
- **Review or optimize:** measure, report the problems that matter, then fix.
- **Set up:** make the standards permanent for the project.

## The order that matters

Correct, then safe, then clear, then fast. Optimizing code that is wrong or unreadable wastes the effort, and most code never needs to be fast. The exception is the shape of the data: a bad schema or a query per row is expensive to undo, so get those right from the start.

## Build

1. **Look first.** Read neighbouring code, the manifest and the project's rules. Follow its existing patterns, even when you'd choose differently: consistency beats preference. Search for an existing helper before writing one.
2. **Shape the data.** Decide what is stored, who owns it, what must be unique, and how it will be read. Details in [references/data-patterns.md](references/data-patterns.md).
3. **Write the smallest thing that fully works.** No speculative options, layers or packages. Include the loading, empty and error cases, because users will hit them.
4. **Make failures visible.** Handle errors where something useful can be done; log them once with context. Details in [references/logging-errors.md](references/logging-errors.md).
5. **Check it.** Run the project's formatter, linter, type check, tests and build. Exercise the changed path. Report what you ran and what you couldn't.

For security-sensitive work also read the matching sibling skill: [auth](../vibe-auth/SKILL.md), [input and APIs](../vibe-input-api/SKILL.md), [database](../vibe-database/SKILL.md), [AI](../vibe-ai-safety/SKILL.md).

## Core standards

**Structure**
- Keep three concerns apart: receiving a request, deciding (business rules), and storing. A route should read like a summary: check the user, validate, call the rule, respond.
- Group by feature once a project has several. Keep things that change together close together.
- One source of truth for each rule, type and constant. But tolerate two similar blocks until you know they change for the same reason; a wrong shared abstraction costs more than duplication.

**Readability**
- Names say what something means: `unpaidInvoices`, not `data2`. Booleans read as questions: `isExpired`. Put units in names: `timeoutMs`, `priceCents`.
- Return early instead of nesting. Split a function when it does two jobs, not at a line count.
- Comments explain why. Delete commented-out code; Git remembers it.

**Types and boundaries**
- Use strict types in TypeScript. Treat `any`, `as` and `!` as claims needing a reason.
- Types disappear at run time, so validate everything from outside (requests, env variables, APIs, AI output) with a schema, and derive the type from it.
- Make impossible states impossible: `{status:'error', error}` or `{status:'ok', data}`, not four optional fields.

**Async and side effects**
- Await or deliberately handle every promise. Run independent work together, with a limit when the list can grow.
- Give every network call a timeout. Retry only temporary failures and only operations that are safe to repeat, with growing random delays and a maximum.
- Read config once at start-up and fail with a clear message if something is missing.

**Tests**
- Test behaviour that would hurt if broken: money, permissions, data changes, and every bug you fix. Prefer a few tests through the real path over many that mock everything.
- Never weaken or delete a test to make it pass.

## Review or optimize

1. **Measure before changing.** Get a number: query plan, response time, bundle size, profiler or Lighthouse. Without one, call it a suspicion.
2. Go where the time usually is, in this order: queries and network round trips, payload and images, JavaScript sent to the browser, rendering, then loops. See [references/performance.md](references/performance.md).
3. Change one thing and measure the same way again. Keep it only if the gain is worth the added complexity. Give before and after numbers; never invent them.
4. Preserve behaviour. Put a test around risky code before refactoring it.

Rank findings by effect on users: wrong data, then failures no one would notice, then slowness, then hard-to-change code. Skip style remarks a formatter could make. For beginners, describe the effect: "this page gets slower with every order you receive."

Scan logs and error handling too: swallowed errors, secrets or personal data in logs, and important events that leave no trace.

## Set up

When the user wants to always code this way:

1. Add [references/project-rules.md](references/project-rules.md) to the project's `CLAUDE.md` (or `AGENTS.md` if that is what it uses). Read the file first, merge with what is there, remove lines that don't apply, and fill in the real commands. These files load in every session, which a skill alone doesn't guarantee, so keep them short.
2. Turn on what tools can enforce: formatter, linter, strict types, and one `check` script that runs everything. Introduce strictness gradually in an existing project so it doesn't produce hundreds of errors at once.
3. Offer CI that runs the same `check` command. Ask before adding packages or CI.
