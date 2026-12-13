---
name: vibe-config
description: Reviews production settings such as CORS, security headers, CSP, cookies, HTTPS, debug mode, error pages, source maps, preview deployments and monitoring, then fixes them without breaking the site. Use before deploying or launching, when setting up hosting, when a CORS error appears, or when someone asks about security headers or turning off debug mode.
---

# Vibe Config

Follow [the shared audit rules](../vibe-secure-all/references/audit-rules.md) for evidence, severity, approvals and re-testing. Optional starting point: `node ../vibe-secure-all/scripts/scan.mjs <project>` (path relative to this skill) lists leads to read, not findings.

Missing headers are usually **hardening**, not holes. Don't let them crowd out a real data leak. Debug consoles, open admin tools and permissive credentialed CORS can be serious.

## Settings

- **CORS:** most same-origin sites need none. If needed, compare against an exact list of origins. Reflecting any origin with credentials lets any website act with a signed-in user's access. `*` is acceptable for truly public, cookie-free data. Never "fix" a CORS error by allowing everything. CORS isn't authentication.
- **Production mode:** framework debug off, real production build, no stack traces, test routes, default accounts, seed logins, GraphQL consoles or public API docs unless intended.
- **Errors:** visitors get a plain message and a request id; details go to private logs. A failing security check denies.
- **Source maps:** upload privately to the error tracker instead of serving them. They reveal code; any secret in them was already exposed.
- **Addresses:** preview, staging and platform default domains often skip the main domain's protection. They shouldn't use production data.
- **Hosting:** HTTPS redirect, least-privilege environment variables by environment, admin tools private, 2FA on host, domain, Git and database accounts, spending alerts. Remove DNS records pointing to deleted services.
- **Containers and servers, if any:** non-root user, only needed ports, updated base image, no secrets in image layers.

## Headers

| Header | Start with | Careful |
|---|---|---|
| `Content-Security-Policy` | `default-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'` plus what the site needs | Try `Content-Security-Policy-Report-Only` first. Prefer nonces or hashes to `'unsafe-inline'` for scripts. Nonces can force dynamic rendering |
| `Strict-Transport-Security` | short `max-age`, later `31536000` | Add `includeSubDomains` or preload only when every subdomain supports HTTPS; hard to reverse |
| `X-Content-Type-Options` | `nosniff` | Needs correct content types |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=()` | Keep what the app uses |
| `X-Frame-Options` | `DENY` as a fallback | Not if the site must be embedded |

Don't add `X-XSS-Protection: 1`; it is obsolete. Private responses need `Cache-Control: private, no-store` where they must not be stored.

Set headers in one place that covers every response, including errors, static files and serverless functions. Check what the host already adds.

## Watch it

Make sure someone would notice an attack: log denied access, login failures and admin actions, alert on error and cost spikes, and monitor uptime. Write down how to switch the site off, who to contact, and how to restore it.

## Prove it

Run the production build locally and inspect real responses with `curl -I` for a page, an API, an error and a static file. Then click through login, payment, fonts, images and embeds with the browser console open, because CSP mistakes appear there. If only the live host can show a setting, list it under "Couldn't check" with steps.
