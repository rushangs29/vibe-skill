<!-- Template: merge into the project's CLAUDE.md or AGENTS.md. Fill in <...>, delete lines that don't apply, and remove this comment. -->

## Coding rules

**Commands:** run `<dev>` · check `<lint + types + tests + build>`. Run the check before saying work is done, and report failures honestly.

**Approach**
- Read the relevant parts of `docs/` before building. If code and documents disagree, say so, and update the document in the same change.
- Read nearby code and reuse existing helpers and patterns. Make the smallest complete change.
- Handle loading, empty and error states. Don't leave placeholders or fake data behind.
- Before adding a package, check it exists, is maintained and is needed.

**Security**
- Secrets live only in server environment variables: never in code, logs, browser code or public-prefixed variables (`NEXT_PUBLIC_`, `VITE_`).
- Every private route, server action and query checks on the server who the user is **and** that the record is theirs. Hiding UI is not protection.
- Validate all outside input with a schema and choose allowed fields explicitly. Use parameterized queries. Never render unsanitized HTML.
- New tables need access rules in the same migration. New public, login and AI endpoints need rate limits.
- If a security check fails or errors, deny.

**Data**
- Enforce rules with database constraints. Use transactions for related writes and make retries safe.
- No query inside a loop; every list has a limit; select only needed columns.
- Money as integer minor units or decimal; time in UTC. Schema changes only through migrations.

**Errors and logs**
- Never swallow errors. Users see a plain message; details go to the structured logger with a request id.
- Never log passwords, tokens, cookies, keys or unnecessary personal data.

**Quality**
- Clear names, early returns, strict types; comments explain why.
- Add a test for money, permissions, data changes and each bug fixed. Never weaken a test to pass.
- Pages work with a keyboard, on a phone, and with readable contrast.

**Ask before:** deleting data or files, production changes, destructive migrations, major upgrades, rewriting Git history.
