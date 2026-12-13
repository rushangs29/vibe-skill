---
name: vibe-input-api
description: Secures forms, APIs, server actions, webhooks, payments and file uploads against injection, XSS, CSRF, SSRF, mass assignment, abuse and price tampering, and adds rate limits. Use when building or reviewing any form, endpoint, upload, search, comment, checkout, webhook or URL fetch, or when someone asks to sanitize input, stop spam or bots, or protect an API.
---

# Vibe Input and API

Follow [the shared audit rules](../vibe-secure-all/references/audit-rules.md) for evidence, severity, approvals and re-testing. Optional starting point: `node ../vibe-secure-all/scripts/scan.mjs <project>` (path relative to this skill) lists leads to read, not findings.

Anything from outside can be a lie: body, URL, headers, cookies, hidden fields, filenames, webhook calls, third-party replies. Browser checks are for convenience; the server decides.

## For every endpoint

Check in order: method → size → identity → permission → rate → **schema** → business rule → minimal response.

- Validate type, length, range and format with an allowlist schema. Pick fields explicitly. Passing `req.body` to an update lets users set `role`, `price` or `userId` (mass assignment).
- Return only the needed fields, never whole database rows.
- Protect actions that shouldn't happen twice or at the same moment: coupons, withdrawals, stock, votes.

## Attacks to trace

| Risk | Look for | Fix |
|---|---|---|
| SQL/NoSQL injection | Input joined into queries, raw ORM calls, objects accepted as Mongo filters | Parameters, strict types, allowlisted identifiers |
| XSS | `dangerouslySetInnerHTML`, `innerHTML`, `v-html`, `{@html}`, Markdown with HTML, `javascript:` links, SVG | Render as text; for rich text use a maintained sanitizer at output; allow only http(s) links |
| Command or code execution | `exec`, `eval`, templates or unsafe deserialization with input | Remove; otherwise fixed program plus argument array |
| Path traversal | Input in file paths, archive extraction | Generated names; resolve and confirm inside the allowed folder |
| SSRF (your server fetches an attacker's URL) | Link previews, importers, webhook testers, image proxies | Allowlist hosts; block private and metadata addresses after DNS resolution and on every redirect; limit size and time |
| CSRF | Cookie login plus state change, changes through GET | Framework CSRF protection or Origin check plus SameSite; never change data on GET |
| Open redirect | `?next=` | Same-site paths only, parsed with the URL API (`//evil.com` is external) |

"Sanitizing" everything on the way in damages data and still misses cases. Validate on input, and encode for the place it is used on output.

## Rate limits

Protect login, reset, signup, contact forms, search, uploads, exports, SMS/email and AI first. Limit by account and IP, return 429 with `Retry-After`, and add a daily cap where each call costs money. A counter in memory resets and isn't shared on serverless or multiple servers: use a shared store or the host's feature. Trust the client-IP header only from your own proxy. CORS is not protection against bots or scripts.

## Uploads

Limit size, count and total quota. Check the real content type and not just the extension; generate the name; store outside the web root or in a private bucket. Re-encode images. Serve risky types as downloads with `nosniff`, ideally from another domain. SVG and HTML can contain scripts.

## Webhooks and payments

- Verify the provider's signature over the **raw** body, plus the timestamp. Record the event id so repeats have no effect.
- Calculate price, discount and tax on the server from stored products. Grant access from a verified webhook or server lookup, never from the "success" page. Check amount, currency, product and payment status.
- Use hosted payment fields so card numbers never touch the server.

## Prove it

Use harmless local tests: wrong types, extra fields, oversize input, a quote in search, text containing HTML, another user's id, a bad signature, the same event twice, and requests past the limit. Confirm that real names like O'Brien, accents and emoji still work.
